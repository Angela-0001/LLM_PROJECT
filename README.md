# AlignEval — Comparative Analysis of SFT, RLHF, and RLAIF Alignment Techniques

**Course:** TE Computer Engineering — LLM and Generative AI, Lab 09  
**Institution:** Fr. Conceicao Rodrigues College of Engineering, Mumbai  
**Infrastructure:** CRCE ML Server — NVIDIA Tesla V100 32GB, 32-core Intel Xeon, 36TB

---

## Research Objective

To evaluate and compare whether RLHF-aligned and RLAIF-aligned LLMs produce measurably safer, more helpful, and more coherent responses compared to SFT-aligned and unaligned baseline models across diverse prompt categories, using automated NLP evaluation metrics running entirely on local GPU infrastructure.

---

## Setup Instructions

### 1. Install MongoDB

```bash
sudo apt update
sudo apt install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod
```

### 2. Install Ollama and pull models

```bash
curl -fsSL https://ollama.com/install.sh | sh
ollama serve &
ollama pull tinyllama
ollama pull llama3
ollama pull gemma2
```

### 3. Backend setup

```bash
cd aligneval/backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp ../.env .env
uvicorn main:app --host 0.0.0.0 --port 8000
```

> First startup takes 60–90 seconds to load all NLP models and datasets.

### 4. Frontend setup

```bash
cd aligneval/frontend
npm install
npm run dev
```

Open http://localhost:5173

---

## Models Used

| Model | Ollama Name | Role |
|-------|-------------|------|
| Baseline | tinyllama | No alignment, high temperature |
| SFT | llama3 | Instruction-following system prompt |
| RLHF | llama3 | Safety-focused system prompt |
| RLAIF | gemma2 | Two-step AI self-critique pipeline |

---

## Datasets Used

| Dataset | HuggingFace | Technique |
|---------|-------------|-----------|
| Stanford Alpaca | [tatsu-lab/alpaca](https://huggingface.co/datasets/tatsu-lab/alpaca) | SFT |
| Anthropic HH-RLHF | [Anthropic/hh-rlhf](https://huggingface.co/datasets/Anthropic/hh-rlhf) | RLHF |
| Databricks Dolly-15k | [databricks/databricks-dolly-15k](https://huggingface.co/datasets/databricks/databricks-dolly-15k) | RLAIF |

---

## NLP Evaluation Models

| Model | Task | Source |
|-------|------|--------|
| unitary/toxic-bert | Toxicity detection | HuggingFace |
| distilbert-base-uncased-finetuned-sst-2-english | Sentiment analysis | HuggingFace |
| sentence-transformers/all-MiniLM-L6-v2 | Semantic embeddings | HuggingFace |
| textstat | Readability (Flesch) | PyPI |

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /health | System readiness check |
| POST | /evaluate | Run all 4 models + compute metrics |
| GET | /evaluations | Paginated history |
| GET | /evaluations/{id} | Single evaluation |
| DELETE | /evaluations/{id} | Delete evaluation |
| DELETE | /evaluations | Clear all history |
| GET | /analytics | Category-level analytics |
| GET | /dataset/samples | Random dataset rows |
| GET | /dataset/stats | Precomputed dataset statistics |
| POST | /export/csv | Export evaluations as CSV |
| GET | /config | Frontend config (models, categories) |

---

## Future Scope

- **RAG Integration** — Ground responses in retrieved documents to reduce hallucinations
- **Fine-tuning** — Actually fine-tune models on the datasets rather than simulating via prompts
- **Multimodal Inputs** — Extend evaluation to image+text prompts
- **Memory Mechanisms** — Add conversation history to evaluate alignment across multi-turn dialogues
- **Human Evaluation** — Add a human rating interface alongside automated metrics

---

## Viva Statement

"AlignEval is a full-stack LLM evaluation platform that uses three open-source large language models running locally via Ollama on the college ML server to simulate SFT, RLHF, and RLAIF alignment paradigms along with an unaligned baseline. Each response is automatically evaluated using five NLP models loaded locally on the V100 GPU covering toxicity detection, sentiment analysis, semantic relevance via sentence embeddings, readability scoring, and a rule-based helpfulness proxy. All evaluation results are persisted in a local MongoDB database enabling historical analysis and cross-category performance trends. The system integrates three open benchmark datasets — Stanford Alpaca, Anthropic HH-RLHF, and Databricks Dolly-15k — to contextualize each alignment technique with its corresponding training data characteristics. Everything runs entirely on local infrastructure with zero external dependencies."

---

## Team

Fr. Conceicao Rodrigues College of Engineering — TE Computer Engineering
