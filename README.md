# FinAI — Enterprise AI Financial Intelligence Monorepo

[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue.svg)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D20.x-green.svg)](https://nodejs.org/)
[![pnpm](https://img.shields.io/badge/pnpm-9.x-orange.svg)](https://pnpm.io/)
[![Next.js](https://img.shields.io/badge/Next.js-15.5-black.svg)](https://nextjs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-10.x-red.svg)](https://nestjs.com/)

FinAI is an enterprise-grade, full-stack, AI-powered personal and family wealth intelligence platform. It provides real-time net worth tracking, automated cash flow calculations, budget adherence scoring, investment portfolio analytics, multi-year goal projections, and an agentic financial advisor powered by local and cloud LLMs.

---

## 🏛️ System Architecture

```mermaid
graph TD
    Client["User Browser (Desktop / Mobile)"]

    subgraph Presentation Layer
        Portal["DevLab Portal (SSO Authority :3000)"]
        Web["FinAI Web (Next.js 15 :3001)"]
    end

    subgraph Service & API Layer
        API["FinAI API (NestJS 11 :4001)"]
        AuthService["Auth & Session Guards (RS256 JWKS)"]
    end

    subgraph AI & Domain Compute
        Gateway["DevLab AI Studio Gateway (:8002)"]
        StudioAPI["DevLab AI Studio API (:4002)"]
        FinanceEngine["@fin-ai/finance-engine (Pure Math)"]
        AIEngine["@fin-ai/ai-engine (ReAct Agent Loop)"]
    end

    subgraph Persistence Layer
        DB[("Neon PostgreSQL (fin-ai)")]
        Prisma[("Prisma ORM Layer")]
    end

    Client -->|HTTPS| Web
    Client -->|SSO Handoff| Portal
    Portal -.->|Cross-Domain RS256 Token| Web
    Web -->|Authenticated REST / SSE| API
    Web -->|Advisor Streaming / Prompts| Gateway
    Web -->|Starter Prompts| StudioAPI
    API --> AuthService
    API --> FinanceEngine
    API --> AIEngine
    AIEngine --> LLM
    API --> Prisma
    Prisma --> DB
```

---

## 📜 Governance & Architecture Documentation

- 📄 **[MIT License](LICENSE)**: Open-source legal licensing and terms.
- 📘 **[System Architecture (`docs/architecture.md`)](docs/architecture.md)** · **[Cloud Deployment (`docs/deployment.md`)](docs/deployment.md)**
- 🧭 **Guides (`docs/guides/`):** [`sso-and-seo.md`](docs/guides/sso-and-seo.md) · [`design-system.md`](docs/guides/design-system.md) · [`testing-standards.md`](docs/guides/testing-standards.md)
- 🛡️ **[Security Policy (`SECURITY.md`)](SECURITY.md)** · **[Contributing Guidelines (`CONTRIBUTING.md`)](CONTRIBUTING.md)** · **[Agent Guidelines (`AGENTS.md`)](AGENTS.md)**
- 📬 **Maintainer & Support**: Yuva DevLab ([yuva.devlab@gmail.com](mailto:yuva.devlab@gmail.com))
- 📐 **[Architecture Decision Records (`docs/adr/`)](docs/adr/)**:
  - [ADR 0001: Pure Platform CSS Architecture with W3C Cascade Layers](docs/adr/0001-platform-css-cascade-layers.md)
  - [ADR 0002: Distributed SSO Authentication & Redirection Loop Protection](docs/adr/0002-distributed-sso-and-loop-guard.md)
  - [ADR 0003: Monorepo Decoupling & Shared Package Boundaries](docs/adr/0003-shared-monorepo-package-boundaries.md)

---

## Workspace Coding Standards & Agent Guidelines (`.agents/AGENTS.md`)

Before writing or modifying code in FinAI, review the official [**`FinAI Coding Standards & Agent Guidelines`**](.agents/AGENTS.md):

- 📐 **2-File Feature Modal Pattern**: `<Entity>Form.tsx` (pure presentation using `<FormDialogField>`) + `<Entity>Dialog.tsx` (Zod `safeParse()` validation, React Query mutations).
- 🧮 **Pure Finance Engine**: `@fin-ai/finance-engine` MUST contain **zero side-effects and zero I/O**.
- ✅ **Centralized Validation**: ALL validation schemas MUST reside in `@fin-ai/validation` and use `.safeParse()`.
- 🔄 **State & Cache**: Feature hooks under `src/features/<name>/api/` using `@tanstack/react-query` with automatic `invalidateQueries()`.
- 🎨 **Styling**: Semantic design system color tokens (`bg-card`, `bg-background`, `border-border`, `text-destructive`) and Lucide icons.

---

## Modular Architecture & Rulebooks (`.agents/rules/`)

This monorepo follows a strict modular architecture governed by topic-specific rulebooks:

- 🏛️ **[`00-core-invariants.md`](.agents/rules/00-core-invariants.md)**: Monorepo package boundaries, hard 250-line rule, and database seed safeguards.
- 💻 **[`01-frontend-web.md`](.agents/rules/01-frontend-web.md)**: 2-file modal pattern, React Query caching, design system semantic tokens, and `@fin-ai/ui`.
- ⚙️ **[`02-backend-api.md`](.agents/rules/02-backend-api.md)**: 5-layer NestJS architecture, controller/service contracts, and repository patterns.
- 🤖 **[`03-ai-advisor.md`](.agents/rules/03-ai-advisor.md)**: ReAct agent loop, tool manifests, financial personas, and 2-phase write confirmations.
- 🧪 **[`04-testing-standards.md`](.agents/rules/04-testing-standards.md)**: Vitest unit testing, Playwright E2E, mock contracts, and zero test side-effects.

### Specialized Domain Agents (`.agents/agents/`)

- 🏦 **[`banking-transaction-sync.agent.md`](.agents/agents/banking-transaction-sync.agent.md)**: Transaction ingestion, account balancing, and ledger integrity.
- 💡 **[`financial-advisor.agent.md`](.agents/agents/financial-advisor.agent.md)**: ReAct advisor streaming, prompt policies, and 2-phase write confirmations.
- 📊 **[`portfolio-risk-analyst.agent.md`](.agents/agents/portfolio-risk-analyst.agent.md)**: Asset allocation, runway math, and goal projection analytics.

---

## Workspace Documentation Directory

Click any link below to navigate to the standalone documentation for that application, feature, or package:

- **Maintainer & Contact:** Yuva DevLab ([yuva.devlab@gmail.com](mailto:yuva.devlab@gmail.com))

### Architecture, Guides & Dual-Lens Feature Specs (`docs/`)

- 🗺️ **[`docs/features/README.md`](docs/features/README.md)**: **Dual-Lens Features & Screens Catalog** — 100% coverage of every UI screen, marketing page, and 20 API controllers from both User (UX) and Technical perspectives.
- 🏛️ **[`docs/architecture.md`](docs/architecture.md)**: System design, Portal OIDC SSO, AI Studio Gateway routing, and database schema.
- 🚀 **[`docs/deployment.md`](docs/deployment.md)**: Vercel, Google Cloud Run, Neon Postgres, and CI/CD deployment runbook.
- 📘 **Guides:** [`sso-and-seo.md`](docs/guides/sso-and-seo.md) · [`design-system.md`](docs/guides/design-system.md) · [`testing-standards.md`](docs/guides/testing-standards.md)

### Applications (`apps/`)

- 📱 **[`apps/web`](apps/web/README.md)**: Next.js 15 App Router frontend application with `@fin-ai/ui` primitives, React Query, and standalone Docker optimization.
- ⚙️ **[`apps/api`](apps/api/README.md)**: NestJS 10 REST API backend service with Prisma ORM, Passport.js JWT authentication, and native Windows Ollama LLM integration.

### Packages (`packages/`)

- 🤖 **[`packages/ai-engine`](packages/ai-engine/README.md)**: **Shared LLM Engine & Prompt Engineering** — System personas, prompt builder factories, follow-up parsers, Ollama streaming client, and ReAct agent tool planning.
- 🧮 **[`packages/finance-engine`](packages/finance-engine/README.md)**: **Core Financial Mathematics & Metrics Engine** — Detailed mathematical formulas for Health Score (0-100), Net Worth, Savings Rate, Cash Flow, Budget Variance, Asset Allocation, and Goal Projections.
- 🗄️ **[`packages/database`](packages/database/README.md)**: PostgreSQL database schema, Prisma Client engine, migration scripts, and seed data.
- 🎨 **[`packages/ui`](packages/ui/README.md)**: Shared React component library built with design system tokens, Radix UI primitives, `<FormDialog>`, and `<FormDialogField>`.
- ✅ **[`packages/validation`](packages/validation/README.md)**: Zod validation schemas and type inferences shared across forms and API DTOs.
- 🏷️ **[`packages/shared-types`](packages/shared-types/README.md)**: Shared TypeScript interfaces, enums (`AccountType`, `TransactionType`), and API payload types.

---

## Monorepo Architecture Map

```text
fin-ai/
├── apps/
│   ├── api/                   # NestJS Backend API Service
│   └── web/                   # Next.js 15 Standalone Frontend
│
├── packages/
│   ├── ai-engine/             # LLM Client, Prompt Templates & Agent Planning
│   ├── database/              # Prisma Database Engine & Schema
│   ├── finance-engine/        # Financial Metric Calculations & Algorithms
│   ├── shared-types/          # TypeScript Types & Interfaces
│   ├── ui/                    # Shared Design System + Radix React Components
│   └── validation/            # Zod Form & API Validation Schemas
│
├── .agents/
│   └── AGENTS.md              # Workspace Coding Standards & Agent Guidelines
│
├── docker/
│   ├── api/Dockerfile         # Multi-stage NestJS Dockerfile
│   ├── web/Dockerfile         # Multi-stage Next.js Dockerfile
│   └── nginx/                 # Nginx Reverse Proxy & SSL Setup
│
├── .github/workflows/         # Code Quality CI Pipeline (ci.yml)
├── docker-compose.yml         # Production Container Orchestration
├── package.json               # Root Workspace Scripts
├── pnpm-workspace.yaml        # Monorepo Workspace Configuration
└── turbo.json                 # Turbo Build Pipeline Cache Engine
```

---

## Quickstart Commands

### Prerequisites

- Node.js `>=24.x` and `pnpm@12.5.1`
- [Infisical CLI](https://infisical.com/docs/cli/overview) (`brew install infisical/get-cli/infisical && infisical login`) — repo is pre-linked via `.infisical.json`

```bash
# 1. Install all monorepo dependencies
pnpm install

# 2. Authenticate with Infisical (one-time per machine; zero .env secrets on disk)
infisical login

# 3. Generate Prisma Client
pnpm db:generate

# 4. Start services with live dev secrets from Infisical
pnpm dev:api  # FinAI API (:4001)
pnpm dev:web  # FinAI Web (:3001)

# Or run with local .env files copied from .env.example:
pnpm dev

# 5. Run linting, typechecking & unit tests across workspace
pnpm check

# 6. Build production workspace artifacts
pnpm build
```
