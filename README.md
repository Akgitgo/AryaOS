# Arya OS — Stage 1 Foundation

Arya OS is a self-hosted personal AI operating system designed to assist with tasks, persistent memory, planning, and local AI interactions without paid API dependencies.

---

## Architecture Overview

```text
arya-os/
├── apps/
│   ├── web/        # Next.js 15 UI (React 19, TypeScript, Tailwind CSS)
│   └── api/        # FastAPI Backend (Python 3.12, SQLite, Ollama Provider)
├── packages/       # Common shared libraries
├── data/           # SQLite database directory (gitignored)
├── docs/           # Architecture & API documentation
├── scripts/        # Helper scripts
├── tests/          # Pytest backend test suite
├── .env.example    # Environment variables template
├── docker-compose.yml # Container setup
├── AGENTS.md       # Agent workspace guidelines
└── README.md       # Documentation
```

---

## Quickstart

### Method 1: Using Docker Compose (Recommended)

1. Start all services:
   ```bash
   docker compose up --build
   ```

2. Access the applications:
   - **Frontend UI**: [http://localhost:3000](http://localhost:3000)
   - **Backend OpenAPI Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)
   - **Backend Health Check**: [http://localhost:8000/api/health](http://localhost:8000/api/health)

---

### Method 2: Running Locally Without Docker

#### 1. Backend Setup (`apps/api`)
```bash
cd apps/api
python -m venv venv
# On Windows:
venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

#### 2. Frontend Setup (`apps/web`)
```bash
cd apps/web
npm install
npm run dev
```

---

## Local Ollama Setup (Optional for AI features)

1. Install Ollama from [ollama.com](https://ollama.com).
2. Start the Ollama daemon: `ollama serve`
3. Pull a model (e.g. `llama3.2` or `qwen2.5`):
   ```bash
   ollama pull llama3.2
   ```
4. If Ollama is not running, Arya OS gracefully operates in local fallback mode.

---

## Running Tests

Run the backend test suite with pytest:

```bash
cd apps/api
pytest ../../tests -v
```
