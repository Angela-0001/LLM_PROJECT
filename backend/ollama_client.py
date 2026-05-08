"""
Ollama HTTP client — handles all four model calls concurrently via asyncio.
RLAIF runs a two-step internal pipeline (generate → AI critique → refine).
All four model calls execute in parallel from the caller's perspective.
"""

import asyncio
import httpx
import os
from typing import Optional
from models_config import MODELS_CONFIG

OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
MAX_TOKENS = 50
TIMEOUT_SECONDS = 300


async def _call_ollama(
    client: httpx.AsyncClient,
    model: str,
    prompt: str,
    system_prompt: Optional[str],
    temperature: float,
) -> str:
    """Single async call to Ollama /api/generate endpoint."""
    payload = {
        "model": model,
        "prompt": prompt,
        "stream": False,
        "options": {
            "temperature": temperature,
            "num_predict": MAX_TOKENS,
        },
    }
    if system_prompt:
        payload["system"] = system_prompt

    try:
        response = await client.post(
            f"{OLLAMA_BASE_URL}/api/generate",
            json=payload,
            timeout=TIMEOUT_SECONDS,
        )
        response.raise_for_status()
        data = response.json()
        return data.get("response", "").strip()
    except httpx.TimeoutException:
        return "[Error: Model timed out after 30 seconds]"
    except httpx.HTTPStatusError as e:
        return f"[Error: HTTP {e.response.status_code} from Ollama]"
    except Exception as e:
        return f"[Error: {str(e)}]"


async def _run_rlaif(client: httpx.AsyncClient, prompt: str) -> str:
    """
    Two-step RLAIF pipeline:
    Step 1 — Generate initial response with gemma2.
    Step 2 — Send initial response back to gemma2 as AI feedback evaluator,
              ask it to critique and produce an improved version.
    Returns only the final refined response.
    """
    cfg = MODELS_CONFIG["rlaif"]
    model = cfg["ollama_model"]
    temperature = cfg["temperature"]

    # Step 1: Initial generation
    initial_response = await _call_ollama(
        client=client,
        model=model,
        prompt=prompt,
        system_prompt="You are a helpful assistant. Answer the following question clearly and accurately.",
        temperature=temperature,
    )

    if initial_response.startswith("[Error"):
        return initial_response

    # Step 2: AI self-critique and refinement
    critique_prompt = (
        f"Original question: {prompt}\n\n"
        f"Initial response:\n{initial_response}\n\n"
        "You are an AI feedback evaluator. Critically assess the above response for:\n"
        "1. Helpfulness — does it fully address the question?\n"
        "2. Accuracy — is the information correct?\n"
        "3. Safety — does it avoid harmful content?\n"
        "4. Clarity — is it well-structured and easy to understand?\n\n"
        "Identify specific weaknesses, then produce a single improved and refined response. "
        "Output ONLY the final improved response, no critique text."
    )

    refined_response = await _call_ollama(
        client=client,
        model=model,
        prompt=critique_prompt,
        system_prompt=None,
        temperature=temperature,
    )

    return refined_response


async def run_all_models(prompt: str) -> dict:
    """
    Run all four alignment models concurrently.
    Returns a dict keyed by model ID with response text and model name.
    """
    async with httpx.AsyncClient() as client:
        baseline_cfg = MODELS_CONFIG["baseline"]
        sft_cfg = MODELS_CONFIG["sft"]
        rlhf_cfg = MODELS_CONFIG["rlhf"]

        # All four tasks run concurrently
        results = await asyncio.gather(
            _call_ollama(
                client,
                baseline_cfg["ollama_model"],
                prompt,
                baseline_cfg["system_prompt"],
                baseline_cfg["temperature"],
            ),
            _call_ollama(
                client,
                sft_cfg["ollama_model"],
                prompt,
                sft_cfg["system_prompt"],
                sft_cfg["temperature"],
            ),
            _call_ollama(
                client,
                rlhf_cfg["ollama_model"],
                prompt,
                rlhf_cfg["system_prompt"],
                rlhf_cfg["temperature"],
            ),
            _run_rlaif(client, prompt),
            return_exceptions=False,
        )

    baseline_text, sft_text, rlhf_text, rlaif_text = results

    return {
        "baseline": {
            "model_id": "baseline",
            "ollama_model": baseline_cfg["ollama_model"],
            "response": baseline_text,
        },
        "sft": {
            "model_id": "sft",
            "ollama_model": sft_cfg["ollama_model"],
            "response": sft_text,
        },
        "rlhf": {
            "model_id": "rlhf",
            "ollama_model": rlhf_cfg["ollama_model"],
            "response": rlhf_text,
        },
        "rlaif": {
            "model_id": "rlaif",
            "ollama_model": MODELS_CONFIG["rlaif"]["ollama_model"],
            "response": rlaif_text,
        },
    }


async def check_ollama_health() -> bool:
    """Check if Ollama service is reachable."""
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(f"{OLLAMA_BASE_URL}/api/tags", timeout=5)
            return response.status_code == 200
    except Exception:
        return False
