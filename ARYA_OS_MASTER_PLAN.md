# ARYA OS --- Free-First Personal AI Operating System

## 1. Vision

Arya OS is a locally hosted personal AI operating system that helps
manage everyday life through:

-   persistent personal memory
-   tasks and planning
-   learning tracking
-   expense tracking
-   commute intelligence
-   proactive detection of repetitive workflows
-   approved automation execution

The product must feel like a real system that is personally useful, not
a generic chatbot or a static dashboard.

Core loop:

**Observe → Remember → Reason → Propose → Get approval → Act → Verify →
Learn**

------------------------------------------------------------------------

# 2. NON-NEGOTIABLE COST CONSTRAINT

## ₹0 / No Paid API Keys

The project MUST work without:

-   OpenAI API
-   Anthropic API
-   Gemini API
-   Google Cloud billing
-   paid vector databases
-   paid automation platforms
-   paid hosting
-   paid model APIs

Do not add a paid API dependency "temporarily" during development.

If an external service normally requires billing, find a free/local
alternative.

### Allowed

-   Local LLMs through Ollama
-   Local ML through scikit-learn / XGBoost if installed locally
-   Local embeddings
-   SQLite
-   Local filesystem
-   Docker
-   Git/GitHub
-   Telegram Bot API where available without paid usage
-   Google OAuth/free consumer APIs where billing is not required
-   Browser automation running locally
-   Open-source Python/Node packages
-   Local scheduled jobs

------------------------------------------------------------------------

# 3. AI STRATEGY

## Primary AI: Local LLM

Use **Ollama** as the local model runtime.

The application must NOT hard-code one model.

Create an abstraction:

``` text
LLMProvider
├── OllamaProvider
└── MockProvider
```

Configuration:

``` env
LLM_PROVIDER=ollama
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=<locally-installed-model>
```

The exact model is configurable. A small Qwen/Llama/Gemma-class instruct
model may be used depending on the machine.

If Ollama is unavailable, the application must still start.

## ML

For predictive tasks use local models:

-   scikit-learn
-   Random Forest
-   Gradient Boosting
-   HistGradientBoosting
-   XGBoost only if locally available and useful

Do NOT invent predictions when insufficient data exists.

Every ML prediction must expose:

-   prediction
-   confidence/uncertainty where possible
-   training-data size
-   model version
-   baseline comparison

If the ML model is worse than the baseline, keep the baseline.

------------------------------------------------------------------------

# 4. MINIMAL TECHNOLOGY STACK

## Frontend

-   Next.js
-   TypeScript
-   Tailwind CSS

## Backend

-   Python
-   FastAPI
-   Pydantic

## Database

**SQLite first.**

Do not introduce PostgreSQL unless a concrete requirement appears.

SQLite keeps Arya OS completely local and zero-cost.

## AI orchestration

Use a lightweight internal orchestration layer first.

LangGraph may be introduced only when multi-step stateful workflows
genuinely require it.

Do NOT add LangChain/LangGraph just for branding.

## Memory

Start with:

-   SQLite structured memory
-   SQLite FTS5 for text search

Only introduce a vector database if semantic retrieval proves necessary.

## Background jobs

Use local scheduled jobs / APScheduler or OS scheduler.

No paid workflow service.

## Packaging

Use Docker Compose where useful, but the system must also run locally
without Docker.

------------------------------------------------------------------------

# 5. SYSTEM ARCHITECTURE

``` text
                         ARYA OS
                            |
                 +----------+----------+
                 |                     |
              WEB UI              AI ORCHESTRATOR
                 |                     |
          +------+-------+       +-----+------+
          |      |       |       |     |      |
        Tasks  Money  Learning  Memory Planner Tools
          |      |       |       |     |      |
          +------+-------+-------+-----+------+
                            |
                     LOCAL DATA LAYER
                            |
                     SQLite + FTS5
                            |
              +-------------+-------------+
              |             |             |
           Commute       Expenses      Activity
              |             |             |
              +-------------+-------------+
                            |
                    PATTERN / META AGENT
                            |
                  Proposed Automations
                            |
                       USER APPROVAL
                            |
                         Execution
                            |
                        Verification
```

------------------------------------------------------------------------

# 6. SECURITY / PERMISSIONS

Arya OS must use **approval-first automation**.

The AI must NOT automatically:

-   send emails
-   delete files
-   make purchases
-   submit applications
-   send messages to other people
-   change important settings
-   execute destructive shell commands

without explicit user approval.

Every tool call should be logged.

Use:

``` text
Tool request
→ permission check
→ approval if required
→ execution
→ result
→ audit log
```

Local secrets belong in `.env` and MUST NOT be committed.

------------------------------------------------------------------------

# 7. CORE MODULES

Arya OS v1 contains:

### 1. Dashboard

A single view of:

-   today's plan
-   important tasks
-   commute
-   learning
-   expenses
-   AI observations
-   pending approvals

### 2. Memory

Stores:

-   facts
-   preferences
-   decisions
-   project context
-   goals
-   important events

Each memory should have:

-   type
-   content
-   source
-   created_at
-   updated_at
-   confidence
-   optional expiry

### 3. Task / Planning

Local tasks with:

-   title
-   priority
-   due date
-   status
-   estimated effort
-   project

### 4. Learning Agent

Tracks:

-   learning goals
-   resources
-   sessions
-   progress
-   planned study time

Provides a daily recommendation based on available time and goals.

### 5. Expense Agent

Tracks:

-   amount
-   category
-   merchant
-   date
-   notes

Provides:

-   daily/weekly/monthly summaries
-   unusual spending detection
-   category trends

No bank credentials are required in v1.

### 6. Commute Agent

Reuse the existing Arya Commute AI concept:

-   commute history
-   actual travel time
-   weather data if available
-   departure time
-   direction
-   prediction
-   prediction error
-   Google Maps link

The existing Google Apps Script commute system remains separate
initially.

Arya OS should consume/import its data rather than rewrite it
immediately.

### 7. Pattern / Meta Agent

Detects repeated workflows from explicitly collected activity events.

Example:

``` text
Open Sheet
→ copy values
→ open CRM
→ paste values
```

After enough repetitions:

> "This workflow occurred 6 times. Estimated manual effort: 38
> minutes/week. I can propose an automation."

The agent proposes an automation; it does not execute automatically.

### 8. Automation Engine

Represent automations as:

``` text
Trigger
→ Conditions
→ Actions
→ Verification
```

Example:

``` text
Trigger: weekday 08:30
Condition: working day
Action: generate commute briefing
Verification: Telegram message sent
```

------------------------------------------------------------------------

# 8. THREE BUILD STAGES ONLY

We deliberately keep the project to **3 major stages**.

------------------------------------------------------------------------

## STAGE 1 --- WORKING LOCAL FOUNDATION

### Goal

A real locally running Arya OS with:

-   Next.js UI
-   FastAPI backend
-   SQLite database
-   health checks
-   configuration system
-   local Ollama integration
-   basic dashboard
-   tasks CRUD
-   memory CRUD
-   clean repository structure
-   tests

### Required architecture

``` text
arya-os/
├── apps/
│   ├── web/
│   └── api/
├── packages/
├── data/
├── docs/
├── scripts/
├── tests/
├── .env.example
├── docker-compose.yml
├── README.md
└── AGENTS.md
```

The exact structure may be improved by the coding agent if it has a
clear technical reason.

### Definition of Done

I can run:

``` bash
docker compose up
```

or the documented local commands and access:

``` text
http://localhost:<frontend-port>
http://localhost:<backend-port>/docs
```

The UI can:

-   create/edit/complete a task
-   create/search/delete a memory
-   display system status
-   send a prompt to the local Ollama model
-   gracefully show "Ollama unavailable"

No paid API key is required.

------------------------------------------------------------------------

## STAGE 2 --- PERSONAL INTELLIGENCE

### Goal

Turn the foundation into a useful personal system.

Build:

-   Learning Agent
-   Expense Agent
-   Commute data ingestion
-   daily briefing
-   personal memory retrieval
-   local ML pipeline
-   anomaly detection
-   Telegram integration
-   activity event logging

### ML rule

Every prediction must be evaluated against a baseline.

Example:

``` text
Baseline MAE: 10.8 min
Model MAE:     7.1 min
```

Only deploy the model if it demonstrably improves performance.

### Definition of Done

Arya OS can answer questions using stored personal data, for example:

> "What should I focus on today?"

> "How much did I spend this week?"

> "What am I currently learning?"

> "What was my average commute last Wednesday?"

> "What important things are pending?"

And produce a daily briefing using local AI.

------------------------------------------------------------------------

## STAGE 3 --- PROACTIVE META-AGENT

### Goal

Make Arya OS genuinely agentic.

Build:

-   activity pattern detection
-   automation proposal generation
-   approval UI
-   tool registry
-   permission system
-   local automation execution
-   execution verification
-   audit logs
-   automation history

Core flow:

``` text
Activity
   ↓
Pattern detection
   ↓
Potential automation
   ↓
AI explanation
   ↓
User approval
   ↓
Generate workflow
   ↓
Run safely
   ↓
Verify
   ↓
Log result
```

### Definition of Done

Arya OS can detect at least one repeated workflow and produce a useful
automation proposal.

The user can approve it, run it, and inspect the execution log.

------------------------------------------------------------------------

# 9. DEVELOPMENT RULES

## Rule 1 --- Build working vertical slices

Never create thousands of lines before testing.

For each task:

``` text
Implement
→ Run
→ Test
→ Verify
→ Commit
→ Continue
```

## Rule 2 --- Do not over-engineer

Prefer:

``` text
SQLite
```

over PostgreSQL.

Prefer:

``` text
simple Python service
```

over unnecessary agent frameworks.

Prefer:

``` text
FTS5
```

over a vector database until needed.

## Rule 3 --- No fake AI

If a feature is rule-based, call it rule-based.

If a model has insufficient data, say:

``` text
Insufficient data
```

Do not manufacture confidence.

## Rule 4 --- Local-first

The application should remain useful when:

-   internet is unavailable
-   Ollama is stopped
-   an optional integration is disconnected

## Rule 5 --- Observable

Every important operation must be logged.

Include:

-   timestamp
-   action
-   component
-   result
-   error
-   model used where applicable

## Rule 6 --- Human approval

External side effects require explicit approval.

## Rule 7 --- Test before expansion

Do not start Stage 2 until Stage 1's Definition of Done is satisfied.

Do not start Stage 3 until Stage 2 is working.

------------------------------------------------------------------------

# 10. c
```

------------------------------------------------------------------------

# 11. WHAT I WANT FROM ANTIGRAVITY

Do not let it produce a giant autonomous implementation without
verification.

Its job is:

**architect → implement → test → report**

Our job is:

**review → verify → improve**

------------------------------------------------------------------------

# 12. PROJECT SUCCESS CRITERIA

Arya OS is successful only if eventually:

### It remembers

> "Why did I choose this architecture?"

### It understands

> "What matters today?"

### It predicts

> "What is likely to happen?"

### It notices

> "You keep doing this manually."

### It proposes

> "I can automate it."

### It acts

> "I executed the approved workflow."

### It verifies

> "The workflow actually succeeded."

### And most importantly

**It saves you real time in your actual life.**

That is the standard for this project.
