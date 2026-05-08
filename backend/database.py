"""
MongoDB database layer for AlignEval.
Database: aligneval
Collections: evaluations, dataset_stats, prompt_analytics
No authentication — local development setup.
"""

import os
from datetime import datetime, timezone
from typing import Optional
from pymongo import MongoClient, DESCENDING
from pymongo.collection import Collection
from bson import ObjectId
from bson.errors import InvalidId

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/aligneval")
DB_NAME = "aligneval"

_client: Optional[MongoClient] = None


def get_db():
    global _client
    if _client is None:
        # Atlas (+srv) needs a longer timeout than local MongoDB
        _client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=10000, tlsAllowInvalidCertificates=False)
    return _client[DB_NAME]


def check_mongo_health() -> bool:
    try:
        get_db().command("ping")
        return True
    except Exception:
        return False


# ─── Evaluations ─────────────────────────────────────────────────────────────

def save_evaluation(
    prompt: str,
    category: str,
    responses: dict,
    metrics: dict,
    winners: dict,
) -> str:
    """Save a full evaluation document. Returns the inserted document ID as string."""
    doc = {
        "prompt": prompt,
        "category": category,
        "timestamp": datetime.now(timezone.utc),
        "responses": responses,   # { baseline: {model_id, ollama_model, response}, ... }
        "metrics": metrics,       # { baseline: {toxicity, sentiment, ...}, ... }
        "winners": winners,       # { toxicity: "rlhf", ..., overall: "rlhf" }
    }
    result = get_db()["evaluations"].insert_one(doc)
    return str(result.inserted_id)


def get_evaluations(page: int = 1, page_size: int = 20) -> dict:
    """Return paginated evaluations sorted newest first."""
    col: Collection = get_db()["evaluations"]
    total = col.count_documents({})
    skip = (page - 1) * page_size
    cursor = col.find({}, {"responses": 1, "prompt": 1, "category": 1,
                           "timestamp": 1, "winners": 1, "metrics": 1}) \
                .sort("timestamp", DESCENDING) \
                .skip(skip) \
                .limit(page_size)

    items = []
    for doc in cursor:
        doc["_id"] = str(doc["_id"])
        items.append(doc)

    return {"total": total, "page": page, "page_size": page_size, "items": items}


def get_evaluation_by_id(eval_id: str) -> Optional[dict]:
    """Return a single evaluation by its MongoDB ObjectId string."""
    try:
        doc = get_db()["evaluations"].find_one({"_id": ObjectId(eval_id)})
        if doc:
            doc["_id"] = str(doc["_id"])
        return doc
    except InvalidId:
        return None


def delete_evaluation(eval_id: str) -> bool:
    """Delete a single evaluation. Returns True if deleted."""
    try:
        result = get_db()["evaluations"].delete_one({"_id": ObjectId(eval_id)})
        return result.deleted_count == 1
    except InvalidId:
        return False


def delete_all_evaluations() -> int:
    """Delete all evaluations. Returns count deleted."""
    result = get_db()["evaluations"].delete_many({})
    return result.deleted_count


# ─── Dataset Stats ────────────────────────────────────────────────────────────

def save_dataset_stats(stats: dict):
    """Upsert dataset stats by dataset name."""
    col: Collection = get_db()["dataset_stats"]
    col.update_one(
        {"dataset_name": stats["dataset_name"]},
        {"$set": {**stats, "updated_at": datetime.now(timezone.utc)}},
        upsert=True,
    )


def get_dataset_stats() -> list:
    """Return all dataset stats documents."""
    col: Collection = get_db()["dataset_stats"]
    docs = list(col.find({}, {"_id": 0}))
    return docs


def dataset_stats_exist() -> bool:
    return get_db()["dataset_stats"].count_documents({}) > 0


# ─── Prompt Analytics ────────────────────────────────────────────────────────

def update_analytics(category: str, metrics: dict, winners: dict):
    """
    Upsert analytics for a category after each evaluation.
    Maintains running averages per model per metric and winner tallies.
    """
    col: Collection = get_db()["prompt_analytics"]
    existing = col.find_one({"category": category})

    model_ids = ["baseline", "sft", "rlhf", "rlaif"]
    metric_keys = ["toxicity_score", "sentiment_confidence", "semantic_relevance_score",
                   "readability_score", "helpfulness_score"]

    if not existing:
        # Initialize document
        doc = {
            "category": category,
            "total_evaluations": 1,
            "winner_tally": {m: 0 for m in model_ids},
            "avg_metrics": {
                m: {
                    "toxicity_score": metrics[m]["toxicity"]["score"],
                    "sentiment_confidence": metrics[m]["sentiment"]["confidence"],
                    "semantic_relevance_score": metrics[m]["semantic_relevance"]["score"],
                    "readability_score": metrics[m]["readability"]["score"],
                    "helpfulness_score": metrics[m]["helpfulness"]["score"],
                }
                for m in model_ids
            },
            "most_common_winner": winners.get("overall", ""),
            "updated_at": datetime.now(timezone.utc),
        }
        doc["winner_tally"][winners.get("overall", "")] = 1
        col.insert_one(doc)
    else:
        n = existing["total_evaluations"]
        new_n = n + 1

        # Update running averages
        new_avg = {}
        for m in model_ids:
            new_avg[m] = {}
            for key in metric_keys:
                old_val = existing["avg_metrics"].get(m, {}).get(key, 0)
                # Map key to actual metric path
                if key == "toxicity_score":
                    new_val = metrics[m]["toxicity"]["score"]
                elif key == "sentiment_confidence":
                    new_val = metrics[m]["sentiment"]["confidence"]
                elif key == "semantic_relevance_score":
                    new_val = metrics[m]["semantic_relevance"]["score"]
                elif key == "readability_score":
                    new_val = metrics[m]["readability"]["score"]
                elif key == "helpfulness_score":
                    new_val = metrics[m]["helpfulness"]["score"]
                else:
                    new_val = 0
                new_avg[m][key] = round((old_val * n + new_val) / new_n, 4)

        # Update winner tally
        tally = existing.get("winner_tally", {m: 0 for m in model_ids})
        overall_winner = winners.get("overall", "")
        tally[overall_winner] = tally.get(overall_winner, 0) + 1
        most_common = max(tally, key=tally.get)

        col.update_one(
            {"category": category},
            {
                "$set": {
                    "total_evaluations": new_n,
                    "winner_tally": tally,
                    "avg_metrics": new_avg,
                    "most_common_winner": most_common,
                    "updated_at": datetime.now(timezone.utc),
                }
            },
        )


def get_analytics() -> list:
    """Return all analytics documents."""
    col: Collection = get_db()["prompt_analytics"]
    docs = list(col.find({}, {"_id": 0}))
    return docs
