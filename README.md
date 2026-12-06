# AryaOS

> Self-hosted personal AI operating system with persistent memory, task/expense/learning trackers, and local Ollama LLM support.

![Next.js](https://img.shields.io/badge/Next.js-15-black)
![FastAPI](https://img.shields.io/badge/FastAPI-Python%203.12-009688)
![Ollama](https://img.shields.io/badge/LLM-Ollama-blue)

## Overview

AryaOS is a self-hosted personal AI operating system designed to assist with tasks, persistent memory, planning, and local AI interactions without paid API dependencies.

## Key Features

- **AI Playground:** Local LLM interaction powered by Ollama (with mock provider fallback)
- **Memory Bank:** Persistent memory storage and retrieval
- **Task Board & Automations:** Task management and automation rules
- **Personal Trackers:** Expense, commute, and learning trackers with ML/analytics services
- **Self-Hosted:** Runs locally via Docker Compose or standalone Python + Node.js

## Tech Stack

- **Frontend:** Next.js 15, React, TypeScript, Tailwind CSS (`apps/web`)
- **Backend:** FastAPI, Python 3.12, SQLAlchemy, SQLite (`apps/api`)
- **AI / LLM:** Ollama local provider
- **Infrastructure:** Docker Compose, Pytest (`tests/`)

## Architecture / Workflow

```text
AryaOS/
├── apps/
│   ├── web/               # Next.js 15 UI
│   └── api/               # FastAPI backend, SQLite models, LLM providers & services
├── data/                  # SQLite database directory (gitignored)
├── tests/                 # Pytest backend test suite
├── .env.example           # Environment variables template
├── docker-compose.yml     # Container setup
└── README.md
```

## Installation & Setup

### Docker Compose (Recommended)

```bash
docker compose up --build
```

- **Frontend UI:** `http://localhost:3000`
- **Backend OpenAPI Docs:** `http://localhost:8000/docs`
- **Backend Health Check:** `http://localhost:8000/api/health`

### Local Development

**Backend (`apps/api`):**
```bash
cd apps/api
python -m venv venv
venv\Scripts\activate        # Linux/macOS: source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

**Frontend (`apps/web`):**
```bash
cd apps/web
npm install
npm run dev
```

## Environment Variables

Copy `.env.example` to `.env` and configure your local database and Ollama settings.

## Roadmap

- [ ] Expanded automation triggers and agent workflows
- [ ] Additional local model provider integrations

## License & Contributing

Contributions and feedback are welcome via issues and pull requests.
