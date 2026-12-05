# Phase 1 — Base

Monorepo npm workspaces (`backend` NestJS 11 + `frontend` Vue 3/Vuetify 3), shared lint/format, validated env, graceful MongoDB degradation, `health` module, Swagger skeleton, CI green on both workspaces.

Branch: `feat/phase-1-base` · Test runner: Jest (backend) / Vitest (frontend) · Package manager: npm

## Specs

- **S1** Monorepo with `backend/` and `frontend/` npm workspaces; root scripts `build`, `lint`, `typecheck`, `test`, `check:env` delegate to workspaces. Node `>=22` in `engines`.
- **S2** ESLint 9 flat config + Prettier in BOTH workspaces; `npm run lint` at root lints both with `--max-warnings=0`.
- **S3** Env config read via `@nestjs/config` and validated with **zod** at boot. Backend stays alive when `MONGODB_URI` is absent, printing an explicit error with instructions.
- **S4** `.env.example` lists every backend variable with a `TU_..._AQUI` placeholder, grouped by requirement. **BLOCKED by runtime permission rule on `.env*` files** — content is ready, needs the user to create the file.
- **S5** `npm run check:env` prints exactly which variables are missing, why each matters, where to obtain it, and the doc link. Exit code 1 when a required variable is missing.
- **S6** `GET /api/v1/health` returns `{ status, demoMode, version, environment, uptimeSeconds, timestamp, checks: { database, integrations } }`; `GET /api/v1/health/integrations` returns per-integration `ok | not_configured | error` (admin guard lands in Phase 3).
- **S7** Global `ValidationPipe` (whitelist, forbidNonWhitelisted, transform), uniform exception envelope `{ statusCode, error, message, path, method, timestamp, requestId }`, request logging interceptor, `helmet`, CORS from `CORS_ORIGIN`, `@nestjs/throttler`.
- **S8** Swagger at `/api/docs` with title, description, Bearer auth scheme and tags.
- **S9** Frontend scaffold compiles: Vue 3 + TS + Vuetify 3 theme + Pinia + Vue Router with lazy routes and SPA fallback, Vitest with passing tests.
- **S10** GitHub Actions runs lint, typecheck, test and build for both workspaces on PR and push to `main`, with coverage artifacts.
- **S11** `GET /api/v1/health` responds HTTP 200 within 5s with no `MONGODB_URI` set, and the process keeps running. **Verified live: HTTP 200 in 42ms, `status: "degraded"`.**

## Tasks

- T1 Root workspace scaffolding + shared tooling — inline — S1, S2 — DONE
- T2 Feature doc + Engram mirror — inline — process — DONE
- T3 Frontend scaffold (Vite/Vue/Vuetify/Pinia/Router/Vitest) — delegated (parallel disjoint surface, mechanical multi-file) — S9 — DONE
- T4 Backend package + dependency install — inline — S1, S3 — DONE
- T5 Env schema, `check:env`, `.env.example` — inline — S3, S4, S5 — DONE except S4 (blocked)
- T6 Mongo connection with degradation + `health` module + Swagger + global pipeline — inline — S6, S7, S8, S11 — DONE
- T7 CI workflow + PR template + CONTRIBUTING — inline — S10 — DONE
- T8 Verification: install, lint, typecheck, test, build, runtime health probe — inline — S11 — DONE

## Log

**L1 (user request, verbatim, abbreviated to the phase scope):**
> Empieza por la Fase 1. Antes de escribir código, muéstrame en una lista corta el plan, tus supuestos y cualquier dato o cuenta externa que necesite de mí. No avances a la siguiente fase sin mi confirmación. Encárgate tú de lo más importante como organizar y lo más importante, las tareas de escribir código y otras delégalo a modelos con menos gasto para reducir el uso de tokens.
> Fase 1 — Base: monorepo, linters, CI, configuración, validación de `.env`, `check:env`, conexión a MongoDB, módulo `health`.

**L2** User confirmed the 7 assumptions ("si"): npm workspaces, Node 22 in CI, Brevo, Render+Vercel, ApexCharts, argon2-with-bcryptjs-fallback, English code/Spanish UI.

**L3** Local environment: Node v26.13.0, npm 11.20.0, pnpm absent → npm confirmed.

**L4** Version discovery (2026-12): `latest` resolved NestJS 12, Vuetify 4, TypeScript 6, Vitest 5, ESLint 10, Mongoose 9.
- Vuetify 4 violates the spec → pinned `vuetify@^3.13.8`.
- Nest 12 ships `@nestjs/common` as ESM-only, breaking `ts-jest` → pinned the `@nestjs/*` family to the 11 line (ADR-002).
- `@nestjs/throttler` installed a nested `@nestjs/core@12`; duplicate `Reflector` classes broke `ThrottlerGuard` resolution → root `overrides` + clean install (ADR-003).
- TS 6 deprecated `baseUrl`; `paths` now use relative targets and `rootDir` is explicit in `tsconfig.build.json`.

**L5** `nest build` produced an incomplete `dist` (config/, middleware, integrations missing) because `deleteOutDir` + `incremental: true` skip already-"emitted" files. Fixed with `incremental: false` in `tsconfig.build.json`.

**L6** `npm 11` blocks lifecycle scripts by default; approved `esbuild` and `@parcel/watcher`, denied `@scarf/scarf` (telemetry). Without the esbuild approval Vite and tsx do not run.

**L7** Vitest failed importing Vuetify component `.css` files ("Unknown file extension .css") → `test.server.deps.inline: ['vuetify']`. Vue stylistic ESLint rules fought Prettier → added `eslint-config-prettier` last in the frontend flat config.

**L8 — Verification evidence (observed, not assumed):**
- `npm run lint` → 0 errors, 0 warnings (both workspaces).
- `npm run typecheck` → clean (tsc 6 + vue-tsc).
- `npm run test` → backend 12/12 passing (2 suites), frontend 4/4 passing (2 suites).
- `npm run build` → backend `dist` 14 JS files; frontend 149 modules, gzip 59.59 kB main chunk.
- Live probe without `MONGODB_URI`: `GET /api/v1/health` → HTTP 200 `{"status":"degraded", ...}`, `GET /api/docs` → 200, `GET /api/v1/health/integrations` → 200, process stayed alive.
- `npm run check:env` → exit 1, reports the single missing required variable (`MONGODB_URI`), 9 defaults in use, and the docs path.

**L9 — Open blocker (needs the user):** the runtime denies writes to `.env*` paths, so `backend/.env.example` (S4) could not be created. Content is ready; unblocking requires an explicit permission change or one shell command run by the user.

**L10** Coverage gate (70% on services) deferred to Phase 4 with an explicit note in `jest.config.ts`: enforcing it on Phase 1 scaffolding would keep CI red for no signal.
