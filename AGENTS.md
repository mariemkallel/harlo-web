# AGENTS.md — Harlo

This file is the authoritative rulebook for any AI coding agent (Claude Code, Copilot, Cursor, Codex, etc.) working in this repository. Read this before touching any file. It encodes decisions that have already been made — do not second-guess them without a documented ADR.

---

## Project Overview

**Harlo** is a web application for co-living households and small residential communities to share short-lived, time-bound status updates with the people they live near — things like "recovering from surgery, quiet hours until Sunday" or "baby sleeping, noise-sensitive until 6pm" — without requiring a face-to-face confrontation. A lightweight tone-check, powered by a small NLP model (Hugging Face Inference API), nudges users away from posting confrontational messages before they go live.

**Harlo is a solo-built product.** Keep code clear and well-structured over clever and terse — this codebase should be readable by any developer picking it up cold.

---

## Repo Structure

```
harlo/
├── frontend/          # React + TypeScript (Vite)
├── backend/           # Node.js + Express + TypeScript
├── docs/
│   ├── decisions/     # Architecture Decision Records (ADRs)
│   └── spec.md        # Full project specification
├── docker-compose.yml # Local dev: Postgres + backend + frontend
├── AGENTS.md          # This file
├── CHANGELOG.md       # Versioned changelog (Keep a Changelog format)
├── .env.example       # Template for required environment variables
└── README.md
```

---

## Non-Negotiable Rules

These are hard constraints. Never violate them, even if a prompt implies otherwise.

- **Never commit secrets.** No API keys, JWT secrets, database URLs, or AWS credentials in any file. All secrets live in `.env` files which are gitignored. Reference them via `process.env.VARIABLE_NAME`.
- **Never hand-edit Prisma migration files.** Always generate migrations via `npx prisma migrate dev`. If a migration needs adjustment, create a new one.
- **Never use `any` in TypeScript** unless absolutely unavoidable and explicitly commented with a `// TODO: type this properly` note.
- **Never skip input validation on API routes.** Every POST/PUT/PATCH endpoint must validate its request body before touching the database. Use `zod` for this.
- **All expiry logic must be timezone-aware.** Store all timestamps as UTC in the database. Display conversion to local time happens on the frontend only.
- **Never bypass the tone-check on status post creation.** It can be a soft warning (user can override), but it must run on every new post before submission reaches the DB.

---

## Commit Convention

Use **Conventional Commits** format on every commit, without exception. This is what feeds the auto-generated CHANGELOG.

```
<type>(<scope>): <short description>

[optional body]
[optional footer]
```

**Types:**
- `feat` — a new feature
- `fix` — a bug fix
- `docs` — documentation only changes
- `refactor` — code change that neither fixes a bug nor adds a feature
- `test` — adding or correcting tests
- `chore` — build process, tooling, dependency updates
- `style` — formatting, whitespace (not CSS)

**Scopes (use these, don't invent new ones without updating this file):**
- `auth`, `groups`, `posts`, `notifications`, `tone-check`, `uploads`, `db`, `ci`, `frontend`, `backend`, `docs`

**Examples:**
```
feat(posts): add auto-expiry scheduled job
fix(auth): handle expired JWT on protected routes
docs(decisions): add ADR for PostgreSQL over MongoDB
chore(ci): add Jenkins lint stage
```

---

## Code Style & Conventions

### TypeScript (applies to both frontend and backend)
- Strict mode enabled (`"strict": true` in tsconfig)
- Prefer `interface` over `type` for object shapes
- Prefer named exports over default exports (easier to grep and refactor)
- File names: `kebab-case.ts` for utilities and services, `PascalCase.tsx` for React components
- No barrel files (`index.ts` re-exports) unless there is a clear grouping reason

### Backend (Node/Express)
- Route files live in `backend/src/routes/` — one file per resource (auth, groups, posts, uploads)
- Business logic lives in `backend/src/services/` — routes should be thin, services should be testable
- Middleware lives in `backend/src/middleware/`
- All routes must be prefixed with `/api/`
- Return consistent JSON response shapes:
  ```json
  { "data": { ... } }          // success
  { "error": "message here" }  // failure
  ```
- Use HTTP status codes correctly. 200 for success, 201 for created, 400 for bad input, 401 for unauthenticated, 403 for unauthorised, 404 for not found, 500 for server errors.

### Frontend (React)
- Components live in `frontend/src/components/`
- Pages live in `frontend/src/pages/`
- Hooks (custom) live in `frontend/src/hooks/`
- API client functions live in `frontend/src/api/` — these are plain TS functions, no JSX, so they can be reused in a React Native version later
- Keep business logic out of components. Components call hooks; hooks call API functions.
- No inline styles. Use Tailwind utility classes.

### Database (Prisma + PostgreSQL)
- Schema file: `backend/prisma/schema.prisma`
- Always run `npx prisma migrate dev --name <descriptive-name>` for schema changes
- Never use raw SQL unless Prisma cannot express the query, and if so, add a comment explaining why
- Model names in PascalCase singular (`User`, `StatusPost`, not `users`, `StatusPosts`)

---

## Environment Variables

The following env vars are required. See `.env.example` for the full list with descriptions.

**Backend:**
- `DATABASE_URL` — Postgres connection string
- `JWT_SECRET` — signing secret for auth tokens
- `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`, `S3_BUCKET_NAME` — S3 uploads
- `HUGGINGFACE_API_KEY` — tone-check inference
- `PORT` — server port (default 4000)

**Frontend:**
- `VITE_API_BASE_URL` — backend URL for API calls

---

## Local Dev Setup

```bash
# 1. Clone and install
git clone https://github.com/<your-username>/harlo.git
cd harlo
cp .env.example .env        # then fill in your values
npm install                  # root-level tooling (linting, etc.)
cd frontend && npm install
cd ../backend && npm install

# 2. Start Postgres via Docker
docker-compose up -d db

# 3. Run DB migrations
cd backend
npx prisma migrate dev

# 4. Start backend and frontend (separate terminals)
npm run dev       # from /backend
npm run dev       # from /frontend
```

---

## Testing Conventions

- Backend: `jest` + `supertest` for route integration tests
- Frontend: `vitest` + `@testing-library/react` for component tests
- Test files live next to the code they test: `service.ts` → `service.test.ts`
- Before any PR, all tests must pass: `npm test` from both `/frontend` and `/backend`
- Do not ship a feature without at least one happy-path test

---

## What NOT to Do

- Do not add new dependencies without a clear reason. Check if the existing stack already handles it.
- Do not add Kubernetes configuration. This is a single-service app; orchestration complexity is not warranted. See `docs/decisions/ADR-003-no-kubernetes.md`.
- Do not switch to MongoDB or add a second database. See `docs/decisions/ADR-001-postgresql.md`.
- Do not replace Jenkins with GitHub Actions. See `docs/decisions/ADR-002-jenkins.md`.
- Do not add authentication via third-party OAuth in v1. Email/password + JWT only for now.
- Do not build petsitting/favor matching, multi-tenant org structures, or mobile UI in v1. These are roadmap items documented in `docs/spec.md`.
