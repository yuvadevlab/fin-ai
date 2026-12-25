# FinAI Core Invariants & Universal Rules

> **MANDATORY FOR ALL AI AGENTS & CODING ASSISTANTS:**
> These core rules apply to every package, language, and tool in the FinAI monorepo. They must never be bypassed.

---

## 0. Strict Git Commit & Push Restriction (CRITICAL)

- **NEVER** run `git commit`, `git push`, or create pull requests without explicit, affirmative user authorization in the current turn.
- General task triggers like "start", "proceed", or "fix" authorize code authoring, linting, and testing ONLY.
- Changes must remain in the working tree or staging until the user explicitly commands to commit.

---

## 1. Monorepo Package Boundaries & Placement

FinAI is organized into strict package boundaries. Never leak side-effects across package boundaries:

```text
fin-ai/
├── apps/
│   ├── web/                     # Next.js 15 App Router Frontend
│   └── api/                     # NestJS 10 REST API Backend & Ollama Agent Loop
└── packages/
    ├── prompts/                 # Centralized prompt templates, personas & prompt builders
    ├── ai-engine/               # LLM runtime adapters, agent loop, tool descriptors & stream events
    ├── finance-engine/          # Pure mathematical calculation engine (zero DB, zero HTTP, zero I/O)
    ├── shared-types/            # Shared TypeScript DTOs, interfaces, constants, and enums
    ├── validation/              # Centralized Zod validation schemas
    ├── ui/                      # Shared design system components & Radix UI primitives
    ├── database/                # Prisma ORM schema, client, and seed definitions
    └── logger/                  # Universal structured Winston logger
```

### Strict Placement Rules

- **Shared Constants & Types (`@fin-ai/shared-types`)**: ANY constants, DTO shapes, Enums (`AccountType`, `TransactionType`, `GoalType`), `QUERY_KEYS`, `API_ENDPOINTS`, `SEARCH_PARAMS`, or TypeScript interfaces shared across apps or packages MUST reside in `@fin-ai/shared-types`. **NEVER duplicate types or constants across apps or packages**.
- **Financial Math (`@fin-ai/finance-engine`)**: ALL financial calculation logic (Health Score, Net Worth, Cash Flow, Savings Rate, Budget Usage, Portfolio Asset Allocation, Goal Projections) MUST reside in `@fin-ai/finance-engine`. **MUST contain zero side-effects, zero I/O, zero database access, and zero HTTP calls**.
- **AI Prompts & Templates (`@fin-ai/prompts`)**: ALL system personas, prompt templates, and prompt builder factory functions MUST reside in `@fin-ai/prompts`. API services must never define inline prompt strings.
- **AI Runtime & Agent Loop (`@fin-ai/ai-engine`)**: LLM provider adapters, agent orchestrator, tool descriptors, and stream events MUST reside in `@fin-ai/ai-engine`.
- **Validation Schemas (`@fin-ai/validation`)**: ALL Zod schemas for forms and API validation MUST reside in `@fin-ai/validation`. Never define inline Zod schemas in web components or backend route handlers.
- **UI Design System (`@fin-ai/ui`)**: Reusable presentation components, dialog primitives, gauges, and form fields MUST live in `@fin-ai/ui`.

---

## 2. Hard Line-Count Rule — Maximum 250 Lines

1. **Strict 250-Line Maximum**: NO file in `apps/web`, `apps/api`, or packages may exceed **250 lines of code**.
2. **Proactive Decomposition**: Whenever a file approaches or exceeds **200 lines**, immediately break it down:
   - **Frontend**: Extract custom form hooks, subcomponents, item renderers, and table columns.
   - **Backend**: Extract repository queries, specialized domain workflows, and pure utility functions.
   - **Constants & Parsing**: Move domain tables, maps, regexes, and formatters into dedicated `*.constants.ts` or `*.utils.ts` files.

---

## 3. Zero-Hardcoding & Centralized Contract Catalogs

1. **No Raw String/Number Literals**:
   - **Route Paths**: Use `APP_ROUTES` and `API_ROUTES` from `@/lib/routes.ts`. Never write `"/ai-advisor"` or `"/ai-advisor/${id}"`.
   - **API Endpoints**: Use `API_ENDPOINTS` from `@fin-ai/shared-types`. Single source of truth for both client and server contracts.
   - **React Query Keys**: Use `QUERY_KEYS` from `@fin-ai/shared-types`. Always use `as const` tuples (`readonly (readonly unknown[])[]`). Never use raw string arrays like `["accounts"]`.
   - **UI Copy Dictionaries**: Use `UI_COPY` from `@/lib/ui-copy/`. Zero hardcoded user-facing strings in UI components.
   - **Enums**: Use canonical enums from `@fin-ai/shared-types` (e.g. `AgentStreamEventType`, `AgentMode`, `ExecutionPhase`, `PhaseStatus`, `AccountType`, `StorageKey`, `SEARCH_PARAMS`).
   - **Enums Over Raw String Unions**: Prefer TypeScript `enum`s or `as const` object dictionaries with mapped types over raw string literal unions (`"dev" | "prod"`). Updating an underlying string value only requires modifying the enum definition.
   - **URL Query Parameters**: Never hardcode raw query parameter strings or fragments like `"?redirect="` or `searchParams.get("token")`. Use `SEARCH_PARAMS` from `@fin-ai/shared-types` and construct URLs via `URLSearchParams`.
   - **Environment Isolation**: Consumer apps manage their own environment variables (e.g. `process.env.NEXT_PUBLIC_*`) and pass them explicitly to shared NPM packages via props or configuration parameters. Shared NPM packages must never implicitly read environment variables.

---

## 4. Standardized Backend Logging (`.info`, `.warn`, `.error` ONLY)

1. **Strict Levels**: Use ONLY `.info`, `.warn`, and `.error`. NEVER use `.debug`, `.log`, `.verbose`, or `.trace`.
2. **No Redundant Class Names**:
   - `new Logger(ClassName.name)` already prepends `[ClassName]`.
   - Log payloads must NOT repeat the class name.
   - Prefix only with the method/action tag: `[methodName] message`.
   - _Example_: `this.logger.info(`[findAll] Listing accounts for user ${userId.slice(0, 8)}`);`

---

## 5. Database & Seed Management Safeguards

### CRITICAL: AI AGENTS MUST NEVER RUN SEED COMMANDS AUTOMATICALLY

> **Agents MUST NOT execute `db:seed`, `prisma db seed`, or any seed-related command without explicit user instruction.**

1. If seed data is missing or stale, **inform the user** and provide the command for them to run manually:
   ```bash
   pnpm --filter @fin-ai/database db:seed
   ```
2. **Never auto-seed** during migrations, schema updates, or test scripts.
3. **Never delete or truncate** existing records. The seed script uses `upsert` exclusively.

---

## 7. Organization Standards & .github Inheritance

- **Attribution**: Author and committer metadata standardized to `yuva.devlab@gmail.com`.
- **Branch Naming**: Must strictly follow: `^(feat|fix|refactor|perf|chore|docs|test|ci|hotfix)/[a-z0-9-]+$`.
- **Pull Requests**: Must conform to the 5-section high-signal template in `yuvadevlab/.github` (Summary, Changes, How to Test, Proof of Verification, Risks).
- **Conventional Commits**: `<type>(<optional-scope>): <imperative summary>`.
- **Pure Platform CSS**: Zero references to legacy utility-first CSS frameworks. All styles use W3C Cascade Layers (`@layer dl-*`) and `@yuva-devlab/tokens`.
- **Semantic Component Architecture (90/10 Standard)**: UI components must declare purpose-revealing semantic classes (`.dl-card`, `.app-card`, `.dl-table`) in domain-scoped modular stylesheets (`< 200 lines`, strictly `< 250 lines`) under `@layer dl-components`. Multi-class utility soup in JSX (`className="class-1 class-2 class-3..."`) is strictly prohibited for component definitions; utilities are reserved exclusively for macro layout orchestration (10% glue). Component themes and variants must be parameterized via CSS variables mapped to `@yuva-devlab/tokens`.

---

## 8. Universal Verification Checklist

Before completing any task, verify:

- [ ] Shared types, endpoints, and query keys reside in `@fin-ai/shared-types` (no duplicates).
- [ ] Zod schemas reside in `@fin-ai/validation` (no inline schemas).
- [ ] Financial calculations reside in `@fin-ai/finance-engine` (pure functions, zero I/O).
- [ ] Zero hardcoded route strings, query keys, or UI text (use `APP_ROUTES`, `QUERY_KEYS`, `UI_COPY`).
- [ ] Log levels strictly limited to `.info`, `.warn`, `.error` with `[methodName]` formatting.
- [ ] No file exceeds 250 lines of code (split proactively at 200 lines).
- [ ] Typechecks pass: `pnpm --filter @fin-ai/api typecheck` and `pnpm --filter @fin-ai/web typecheck`.
- [ ] Full monorepo build passes: `pnpm build`.
- [ ] No database seed commands were executed automatically.
