# Arya OS — Agent Instructions & Rules

## Workspace Overview
Arya OS is a free-first, self-hosted personal AI operating system.

## Key Architectural Principles
1. **Zero Paid API Dependencies**: No OpenAI, Anthropic, Gemini, or paid vector databases. All AI features must run locally using Ollama (`OllamaProvider`) or local ML (`scikit-learn`).
2. **Local-First & Resilient**: Database runs on local SQLite (`data/arya_os.db`). If Ollama is offline, the API and web UI must operate seamlessly with fallback status indicators.
3. **Monorepo Structure**:
   - `apps/web/`: Next.js 15 UI
   - `apps/api/`: FastAPI Backend
   - `data/`: SQLite database storage
   - `tests/`: Pytest suite
4. **Vertical Slice Development**: Always implement, test, and verify vertical slices incrementally.
