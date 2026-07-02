# SAARTHI — Teaching Companion

An AI-powered teaching companion for educators to reflect on their day, chat with a warm AI assistant, track student growth through micro-improvement stories, and see classroom insights.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server
- `pnpm --filter @workspace/saarthi run dev` — run the frontend
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string
- Required secret: `GEMINI_API_KEY` — for AI chat streaming (set in Replit Secrets)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS + shadcn/ui + wouter (routing)
- API: Express 5 + Drizzle ORM + OpenAPI-first (Orval codegen)
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- AI: Google Gemini SDK (`@google/genai`) with SSE streaming
- Charts: Recharts
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/saarthi/` — React Vite frontend (main app)
- `artifacts/api-server/` — Express API server
- `lib/api-spec/openapi.yaml` — API contract source of truth
- `lib/db/src/schema/` — Drizzle schemas (students, improvement_stories, conversations, messages)
- `lib/api-client-react/src/generated/api.ts` — React Query hooks (auto-generated)
- `lib/api-zod/src/generated/api.ts` — Zod validation schemas (auto-generated)

## Architecture decisions

- **OpenAPI-first contract:** All endpoints are defined in `openapi.yaml` first; Orval generates Zod schemas and React Query hooks. The server and client stay in sync automatically.
- **Gemini for AI chat:** The streaming chat endpoint uses the Google Gemini SDK with SSE, not the Replit AI integrations proxy, because the user provides their own API key via secrets.
- **Unified conversation model:** The `conversations` and `messages` tables (from the OpenAI integration template) are reused with the Gemini backend — endpoints keep the `/openai/` prefix for API stability, but the AI provider is Gemini.
- **Frontend routing via wouter:** Lightweight router; pages live in `artifacts/saarthi/src/pages/`.

## Product

- **SAARTHI Chat** — AI companion for teachers to reflect on their day, vent about challenges, or celebrate wins. Supports multiple conversation threads with real-time streaming.
- **Students Roster** — View, add, edit, and search students. Each student has a profile with teacher notes.
- **Student Profile** — Detailed view with a growth timeline of improvement stories (micro-wins). Add new stories with category, impact level, and description.
- **Classroom Insights** — Dashboard with total stats, wins-by-category bar chart, top growers, and a feed of recent highlights.

## User preferences

- AI provider: Gemini (user's own API key)
- Warm, human design aesthetic with earthy tones (terracotta/cream) and serif headings (Fraunces)

## Gotchas

- The frontend uses `import.meta.env.BASE_URL` for API calls — do not hardcode `localhost` URLs.
- After changing `openapi.yaml`, always run `pnpm --filter @workspace/api-spec run codegen` before typechecking.
- If the DB schema changes, run `pnpm --filter @workspace/db run push`.
- The `@import url(...)` for Google Fonts must be the first line in `index.css` (before Tailwind imports).
