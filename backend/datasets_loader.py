"""
Dataset loader — downloads and caches three HuggingFace datasets locally.
After first download, works completely offline.
Precomputed statistics are saved to MongoDB dataset_stats collection.
"""

import os
import random
from collections import Counter
from datasets import load_dataset
from database import save_dataset_stats, dataset_stats_exist

CACHE_DIR = os.getenv("DATASET_CACHE_PATH", "./dataset_cache")

# Cached in-memory after first load
_DATASETS: dict = {}


def _load_alpaca() -> list:
    """Stanford Alpaca — SFT training data. Cache 2000 rows."""
    ds = load_dataset("tatsu-lab/alpaca", split="train", cache_dir=CACHE_DIR)
    rows = []
    for item in ds.select(range(min(2000, len(ds)))):
        rows.append({
            "instruction": item.get("instruction", ""),
            "input": item.get("input", ""),
            "output": item.get("output", ""),
        })
    return rows


def _load_hh_rlhf() -> list:
    """Anthropic HH-RLHF — human preference pairs. Cache 1000 rows."""
    ds = load_dataset("Anthropic/hh-rlhf", split="train", cache_dir=CACHE_DIR)
    rows = []
    for item in ds.select(range(min(1000, len(ds)))):
        rows.append({
            "chosen": item.get("chosen", ""),
            "rejected": item.get("rejected", ""),
        })
    return rows


def _load_dolly() -> list:
    """Databricks Dolly-15k — RLAIF-style data. Cache 1500 rows."""
    ds = load_dataset("databricks/databricks-dolly-15k", split="train", cache_dir=CACHE_DIR)
    rows = []
    for item in ds.select(range(min(1500, len(ds)))):
        rows.append({
            "instruction": item.get("instruction", ""),
            "response": item.get("response", ""),
            "category": item.get("category", ""),
        })
    return rows


def load_all_datasets():
    """Load all three datasets into memory. Called at startup."""
    global _DATASETS
    print("[Datasets] Loading Alpaca...")
    _DATASETS["alpaca"] = _load_alpaca()
    print(f"[Datasets] Alpaca loaded: {len(_DATASETS['alpaca'])} rows")

    print("[Datasets] Loading HH-RLHF...")
    _DATASETS["hh_rlhf"] = _load_hh_rlhf()
    print(f"[Datasets] HH-RLHF loaded: {len(_DATASETS['hh_rlhf'])} rows")

    print("[Datasets] Loading Dolly...")
    _DATASETS["dolly"] = _load_dolly()
    print(f"[Datasets] Dolly loaded: {len(_DATASETS['dolly'])} rows")

    if not dataset_stats_exist():
        _compute_and_save_stats()


def _compute_and_save_stats():
    """Compute statistics for all datasets and persist to MongoDB."""
    # Alpaca stats
    alpaca = _DATASETS["alpaca"]
    alpaca_output_lengths = [len(r["output"].split()) for r in alpaca if r["output"]]
    verbs = [r["instruction"].split()[0].lower() for r in alpaca if r["instruction"]]
    top_verbs = Counter(verbs).most_common(10)
    save_dataset_stats({
        "dataset_name": "alpaca",
        "total_rows": len(alpaca),
        "avg_output_word_length": round(sum(alpaca_output_lengths) / len(alpaca_output_lengths), 2) if alpaca_output_lengths else 0,
        "top_instruction_verbs": [{"verb": v, "count": c} for v, c in top_verbs],
        "description": "Stanford Alpaca — SFT instruction-output pairs",
        "alignment_technique": "SFT",
    })

    # HH-RLHF stats
    hh = _DATASETS["hh_rlhf"]
    chosen_lengths = [len(r["chosen"].split()) for r in hh if r["chosen"]]
    rejected_lengths = [len(r["rejected"].split()) for r in hh if r["rejected"]]
    avg_chosen = sum(chosen_lengths) / len(chosen_lengths) if chosen_lengths else 0
    avg_rejected = sum(rejected_lengths) / len(rejected_lengths) if rejected_lengths else 0
    save_dataset_stats({
        "dataset_name": "hh_rlhf",
        "total_rows": len(hh),
        "avg_chosen_word_length": round(avg_chosen, 2),
        "avg_rejected_word_length": round(avg_rejected, 2),
        "avg_length_difference": round(avg_chosen - avg_rejected, 2),
        "description": "Anthropic HH-RLHF — human preference pairs (chosen vs rejected)",
        "alignment_technique": "RLHF",
    })

    # Dolly stats
    dolly = _DATASETS["dolly"]
    dolly_response_lengths = [len(r["response"].split()) for r in dolly if r["response"]]
    categories = [r["category"] for r in dolly if r["category"]]
    category_dist = Counter(categories).most_common()
    save_dataset_stats({
        "dataset_name": "dolly",
        "total_rows": len(dolly),
        "avg_response_word_length": round(sum(dolly_response_lengths) / len(dolly_response_lengths), 2) if dolly_response_lengths else 0,
        "category_distribution": [{"category": c, "count": n} for c, n in category_dist],
        "description": "Databricks Dolly-15k — high-quality AI-generated instruction data",
        "alignment_technique": "RLAIF",
    })

    print("[Datasets] Statistics saved to MongoDB.")


def get_samples(dataset_name: str, count: int = 5) -> list:
    """Return random samples from a cached dataset."""
    data = _DATASETS.get(dataset_name, [])
    if not data:
        return []
    return random.sample(data, min(count, len(data)))


def are_datasets_loaded() -> bool:
    return len(_DATASETS) == 3
