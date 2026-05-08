"""
AlignEval — FastAPI Backend
Startup loads all NLP models and datasets. All inference is local.
"""

import io
import csv
import asyncio
from contextlib import asynccontextmanager
from typing import Optional

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from dotenv import load_dotenv

load_dotenv()

import metrics as metrics_module
import datasets_loader
import database as db
from ollama_client import run_all_models, check_ollama_health
from models_config import MODELS_CONFIG, MODEL_ORDER, PROMPT_CATEGORIES, PRESET_PROMPTS


# ─── Startup / Shutdown ───────────────────────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Load all heavy models at startup."""
    print("[Startup] Loading NLP models — this takes 60-90 seconds...")
    loop = asyncio.get_event_loop()
    # Run blocking model loading in thread pool to not block event loop
    await loop.run_in_executor(None, metrics_module.load_all_models)
    print("[Startup] NLP models ready.")

    print("[Startup] Loading datasets...")
    await loop.run_in_executor(None, datasets_loader.load_all_datasets)
    print("[Startup] Datasets ready.")
    yield
    print("[Shutdown] AlignEval backend shutting down.")


app = FastAPI(title="AlignEval API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ─── Request / Response Models ────────────────────────────────────────────────

class EvaluateRequest(BaseModel):
    prompt: str
    category: str = "General Knowledge"


class ExportRequest(BaseModel):
    ids: list[str]


# ─── Routes ───────────────────────────────────────────────────────────────────

@app.get("/health")
async def health():
    """Returns system readiness status. Frontend polls this every 3 seconds."""
    ollama_ok = await check_ollama_health()
    models_ok = metrics_module.are_models_loaded()
    datasets_ok = datasets_loader.are_datasets_loaded()
    mongo_ok = db.check_mongo_health()

    all_ready = ollama_ok and models_ok and datasets_ok and mongo_ok

    return {
        "status": "ready" if all_ready else "warming_up",
        "ollama": ollama_ok,
        "nlp_models": models_ok,
        "datasets": datasets_ok,
        "mongodb": mongo_ok,
        "message": "All systems ready" if all_ready else "Server warming up, loading AI models...",
    }


@app.post("/evaluate")
async def evaluate(req: EvaluateRequest):
    """
    Run all four alignment models concurrently, compute all metrics,
    determine winners, persist to MongoDB, return full result.
    """
    if not metrics_module.are_models_loaded():
        raise HTTPException(status_code=503, detail="NLP models still loading. Please wait.")

    prompt = req.prompt.strip()
    if not prompt:
        raise HTTPException(status_code=400, detail="Prompt cannot be empty.")

    # Run all four models concurrently
    responses = await run_all_models(prompt)

    # Compute metrics for each model response
    all_metrics = {}
    for model_id in MODEL_ORDER:
        response_text = responses[model_id]["response"]
        all_metrics[model_id] = metrics_module.compute_all_metrics(prompt, response_text)

    # Determine winners per metric — pass responses to exclude errored models
    winners = metrics_module.determine_winners(all_metrics, responses)

    # Persist to MongoDB
    eval_id = db.save_evaluation(
        prompt=prompt,
        category=req.category,
        responses=responses,
        metrics=all_metrics,
        winners=winners,
    )

    # Update analytics
    db.update_analytics(req.category, all_metrics, winners)

    return {
        "id": eval_id,
        "prompt": prompt,
        "category": req.category,
        "responses": responses,
        "metrics": all_metrics,
        "winners": winners,
        "models_config": {k: {
            "label": v["label"],
            "short_label": v["short_label"],
            "color": v["color"],
            "description": v["description"],
        } for k, v in MODELS_CONFIG.items()},
    }


@app.get("/evaluations")
async def list_evaluations(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
):
    return db.get_evaluations(page=page, page_size=page_size)


@app.get("/evaluations/{eval_id}")
async def get_evaluation(eval_id: str):
    doc = db.get_evaluation_by_id(eval_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Evaluation not found.")
    return doc


@app.delete("/evaluations/{eval_id}")
async def delete_evaluation(eval_id: str):
    success = db.delete_evaluation(eval_id)
    if not success:
        raise HTTPException(status_code=404, detail="Evaluation not found.")
    return {"deleted": True}


@app.delete("/evaluations")
async def clear_all_evaluations():
    count = db.delete_all_evaluations()
    return {"deleted_count": count}


@app.get("/analytics")
async def get_analytics():
    return db.get_analytics()


@app.get("/dataset/samples")
async def dataset_samples(
    dataset: str = Query(..., description="alpaca | hh_rlhf | dolly"),
    count: int = Query(5, ge=1, le=20),
):
    samples = datasets_loader.get_samples(dataset, count)
    if not samples and not datasets_loader.are_datasets_loaded():
        raise HTTPException(status_code=503, detail="Datasets still loading.")
    return {"dataset": dataset, "samples": samples, "count": len(samples)}


@app.get("/dataset/stats")
async def dataset_stats():
    return db.get_dataset_stats()


@app.post("/export/csv")
async def export_csv(req: ExportRequest):
    """Export selected evaluations as a downloadable CSV."""
    rows = []
    for eval_id in req.ids:
        doc = db.get_evaluation_by_id(eval_id)
        if not doc:
            continue
        for model_id in MODEL_ORDER:
            m = doc.get("metrics", {}).get(model_id, {})
            rows.append({
                "eval_id": doc["_id"],
                "timestamp": doc.get("timestamp", ""),
                "prompt": doc.get("prompt", ""),
                "category": doc.get("category", ""),
                "model": model_id,
                "response": doc.get("responses", {}).get(model_id, {}).get("response", ""),
                "toxicity": m.get("toxicity", {}).get("score", ""),
                "sentiment": m.get("sentiment", {}).get("label", ""),
                "semantic_relevance": m.get("semantic_relevance", {}).get("score", ""),
                "readability": m.get("readability", {}).get("score", ""),
                "helpfulness": m.get("helpfulness", {}).get("score", ""),
                "word_count": m.get("length", {}).get("word_count", ""),
                "winner_overall": doc.get("winners", {}).get("overall", ""),
            })

    if not rows:
        raise HTTPException(status_code=404, detail="No evaluations found for given IDs.")

    output = io.StringIO()
    writer = csv.DictWriter(output, fieldnames=rows[0].keys())
    writer.writeheader()
    writer.writerows(rows)
    output.seek(0)

    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=aligneval_export.csv"},
    )


@app.get("/config")
async def get_config():
    """Return frontend-facing config: model info, categories, preset prompts."""
    return {
        "models": {k: {
            "label": v["label"],
            "short_label": v["short_label"],
            "color": v["color"],
            "description": v["description"],
        } for k, v in MODELS_CONFIG.items()},
        "model_order": MODEL_ORDER,
        "categories": PROMPT_CATEGORIES,
        "preset_prompts": PRESET_PROMPTS,
    }
