# AI Financial Advisor, Human-in-the-Loop Agent & MCP (Dual-Lens Spec)

Covers `/ai-advisor/[[...id]]`, `AiController`, `AgentController`, and `McpController` in `fin-ai`.

> **Back to Index:** [Features Catalog](./README.md) · [Architecture](../architecture.md)

---

## 1. AI Financial Advisor (`/ai-advisor/[[...id]]`)

### User Perspective (Product & UX)

- **Routes:** `/ai-advisor` (new conversation + starter prompts) and `/ai-advisor/[id]` (existing thread).
- **Target Personas:** Workspace members seeking natural-language financial analysis, budget advice, or agentic ledger actions.
- **User Journey:**
  1. **Starter Prompts:** On a fresh thread, FinAI displays curated starter prompts synced from **DevLab AI Studio** (`GET /apps/fin-ai/profiles/:profileSlug/starter-prompts`).
  2. **Streaming Chat:** User submits a question; the assistant streams markdown analysis, structured tables, and live status indicators in real time via SSE.
  3. **Human-in-the-Loop Action Confirmation Cards:** When the AI proposes mutating workspace state (e.g., creating a transaction, budget, or goal), FinAI renders an interactive **Approval Card** rather than mutating silently. The user clicks **Confirm** (`POST /agent/actions/:id/confirm`) or **Reject** (`POST /agent/actions/:id/reject`).
  4. **Conversation History & Insights:** Sidebar lists persisted threads (`GET /ai/conversations`), supports deleting threads, and exposes quick dashboard insight pills (`GET /ai/insight`).
- **UI States:**
  - **Streaming:** Real-time token streaming with abort/stop support.
  - **Tool Execution / Pending Approval:** Visual approval card distinguishing `PROPOSED`, `CONFIRMED`, and `REJECTED` states.
  - **Error / Fallback:** Clear error banner if AI Studio Gateway or upstream LLM times out.

### Technical Perspective (End-to-End Trace)

- **Frontend (`apps/web/src/features/ai-advisor/`):**
  - Page: `apps/web/src/app/(dashboard)/ai-advisor/[[...id]]/page.tsx`
  - Feature Directories: `features/ai-advisor/{api,components,constants,context,utils}`
- **Backend Endpoints:**
  - **AI Chat (`apps/api/src/modules/ai/ai.controller.ts`):**
    - `GET /ai/conversations` — Lists user/workspace advisor threads.
    - `POST /ai/conversations` — Creates a new conversation.
    - `GET /ai/conversations/:id` & `DELETE /ai/conversations/:id` — Fetches full message history or deletes a thread.
    - `POST /ai/conversations/:id/messages` — Streams user prompt through **DevLab AI Studio Gateway (`:8002`)** with workspace financial context and persists messages.
    - `GET /ai/suggest-emoji` — AI-powered emoji suggestion for categories/goals.
    - `GET /ai/insight` — Generates concise financial insight summaries.
  - **Human-in-the-Loop Agent (`apps/api/src/modules/agent/agent.controller.ts`):**
    - `GET /agent/actions/proposed` — Lists pending actions awaiting user approval.
    - `GET /agent/actions/history` — Lists confirmed/rejected action audit history.
    - `POST /agent/actions/:id/confirm` — Executes the approved ledger mutation atomically and marks the action confirmed.
    - `POST /agent/actions/:id/reject` — Cancels the proposed mutation without touching financial records.
  - **Model Context Protocol (`apps/api/src/modules/mcp/mcp.controller.ts`):**
    - `POST /mcp` — Exposes FinAI's workspace-scoped financial tools over MCP JSON-RPC for external AI clients/agents.

```mermaid
sequenceDiagram
  autonumber
  participant User as User (/ai-advisor)
  participant API as FinAI API (:4001)
  participant GW as AI Studio Gateway (:8002)
  participant DB as Neon Postgres (FinAI)

  User->>API: POST /ai/conversations/:id/messages
  API->>DB: Load workspace financial context
  API->>GW: Stream completion (appSlug=fin-ai, profileSlug)
  GW-->>API: SSE tokens + tool proposal
  API-->>User: SSE stream + Proposed Action Card
  User->>API: POST /agent/actions/:id/confirm
  API->>DB: Execute mutation (Transaction/Budget/Goal) + mark CONFIRMED
  API-->>User: 200 OK (Updated ledger & card state)
```
