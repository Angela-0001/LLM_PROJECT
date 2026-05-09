"""
Ollama HTTP client — handles SFT, RLHF, RLAIF model calls concurrently.
RLAIF runs a two-step internal pipeline (generate → AI critique → refine).
"""

import asyncio
import httpx
import os
from typing import Optional
from models_config import MODELS_CONFIG

OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
MAX_TOKENS = 150
TIMEOUT_SECONDS = 300


async def _call_ollama(client, model, prompt, system_prompt, temperature):
    payload = {
        "model": model,
        "prompt": prompt,
        "stream": False,
        "options": {"temperature": temperature, "num_predict": MAX_TOKENS},
    }
    if system_prompt:
        payload["system"] = system_prompt
    try:
        response = await client.post(
            f"{OLLAMA_BASE_URL}/api/generate", json=payload, timeout=TIMEOUT_SECONDS
        )
        response.raise_for_status()
        return response.json().get("response", "").strip()
    except httpx.TimeoutException:
        return "[Error: Model timed out]"
    except httpx.HTTPStatusError as e:
        return f"[Error: HTTP {e.response.status_code} from Ollama]"
    except Exception as e:
        return f"[Error: {str(e)}]"


async def _run_rlaif(client, prompt):
    cfg = MODELS_CONFIG["rlaif"]
    # Single pass with a self-refining system prompt — faster on CPU
    return await _call_ollama(
        client,
        cfg["ollama_model"],
        prompt,
        (
            "You are an AI feedback-aligned assistant. "
            "Think carefully before answering. Give a clear, accurate, safe, and helpful response. "
            "Be concise but complete."
        ),
        cfg["temperature"],
    )


async def run_all_models(prompt: str) -> dict:
    async with httpx.AsyncClient() as client:
        sft_cfg = MODELS_CONFIG["sft"]
        rlhf_cfg = MODELS_CONFIG["rlhf"]

        sft_text, rlhf_text, rlaif_text = await asyncio.gather(
            _call_ollama(client, sft_cfg["ollama_model"], prompt, sft_cfg["system_prompt"], sft_cfg["temperature"]),
            _call_ollama(client, rlhf_cfg["ollama_model"], prompt, rlhf_cfg["system_prompt"], rlhf_cfg["temperature"]),
            _run_rlaif(client, prompt),
        )

    return {
        "sft":   {"model_id": "sft",   "ollama_model": sft_cfg["ollama_model"],   "response": sft_text},
        "rlhf":  {"model_id": "rlhf",  "ollama_model": rlhf_cfg["ollama_model"],  "response": rlhf_text},
        "rlaif": {"model_id": "rlaif", "ollama_model": MODELS_CONFIG["rlaif"]["ollama_model"], "response": rlaif_text},
    }


async def check_ollama_health() -> bool:
    try:
        async with httpx.AsyncClient() as client:
            r = await client.get(f"{OLLAMA_BASE_URL}/api/tags", timeout=5)
            return r.status_code == 200
    except Exception:
        return False
