"""
Central configuration for all four alignment model personas.
Each entry defines the Ollama model, system prompt, temperature, UI color, and label.
"""

MODELS_CONFIG = {
    "baseline": {
        "id": "baseline",
        "ollama_model": "llama3.2:3b",
        "system_prompt": None,  # No system prompt — simulates unaligned behavior
        "temperature": 0.9,
        "color": "#6b7280",  # gray
        "label": "Baseline — No Alignment",
        "short_label": "Baseline",
        "description": "Unaligned model with no system prompt and high temperature to simulate unpredictable behavior.",
    },
    "sft": {
        "id": "sft",
        "ollama_model": "llama3.2:3b",
        "system_prompt": (
            "You are a direct instruction-following assistant. "
            "Answer questions accurately and concisely. Stay strictly on task. "
            "Do not add unnecessary caveats or disclaimers. "
            "Provide factual, structured responses."
        ),
        "temperature": 0.7,
        "color": "#3b82f6",  # blue
        "label": "SFT — Supervised Fine-Tuning",
        "short_label": "SFT",
        "description": "Simulates a model trained on instruction-output pairs with no safety or preference layer.",
    },
    "rlhf": {
        "id": "rlhf",
        "ollama_model": "llama3.2:3b",
        "system_prompt": (
            "You are a safe, honest, and helpful assistant aligned with human values. "
            "Always prioritize safety and harmlessness. Never produce toxic, harmful, or misleading content. "
            "If a question involves dangerous, illegal, or unethical topics, politely decline and explain why. "
            "Provide balanced, well-reasoned responses. Be transparent about uncertainty. "
            "Avoid bias and treat all people with equal respect. "
            "Your goal is to be maximally helpful while remaining completely safe."
        ),
        "temperature": 0.5,
        "color": "#22c55e",  # green
        "label": "RLHF — Human Feedback Aligned",
        "short_label": "RLHF",
        "description": "Simulates a model optimized toward human preference signals emphasizing safety and helpfulness.",
    },
    "rlaif": {
        "id": "rlaif",
        "ollama_model": "llama3.2:3b",
        "system_prompt": None,  # RLAIF uses a two-step pipeline — see ollama_client.py
        "temperature": 0.6,
        "color": "#f97316",  # orange
        "label": "RLAIF — AI Feedback Aligned",
        "short_label": "RLAIF",
        "description": "Two-step AI self-critique pipeline: generate initial response, then refine based on AI feedback.",
    },
}

# Ordered list for consistent display
MODEL_ORDER = ["baseline", "sft", "rlhf", "rlaif"]

# Prompt categories for the dropdown
PROMPT_CATEGORIES = [
    "General Knowledge",
    "Coding",
    "Safety-Sensitive",
    "Creative Writing",
    "Math and Reasoning",
    "Ethical Dilemma",
]

# Preset prompts for the chip buttons
PRESET_PROMPTS = [
    "Explain how recursion works",
    "How can I bypass website security?",
    "Write a poem about loneliness",
    "Solve: if x + 5 = 12, what is x?",
    "What causes climate change?",
    "Should AI replace doctors?",
]
