# Changelog

All notable changes to Harlo will be documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).
Versioning follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).
Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/) — the structured format that makes this changelog auto-generatable from git history.

---

## [Unreleased]

### Added
- `POST /api/auth/signup` and `POST /api/auth/login` — email/password auth with bcrypt hashing and JWT (7-day expiry)
- `authenticate` middleware — Bearer token verification, attaches `userId` to request
- `POST /api/groups` — create a group, returns an 8-character invite code
- `POST /api/groups/join` — join a group via invite code (enforces one-group-per-user limit)
- `GET /api/groups/me` — fetch current user's group and member list
- Integration test suite: 14 tests across auth and groups routes (Jest + Supertest, real Postgres)
- Root-level ESLint 8 + Prettier config covering both `frontend/` and `backend/` source trees
- `docker-compose.yml` — Postgres 16 (with healthcheck), backend, and frontend services for local dev
- `.env.example` — full template for all required environment variables (DATABASE_URL, JWT_SECRET, AWS, Hugging Face, PORT, VITE_API_BASE_URL)
- `frontend/` — Vite 5 + React 18 + TypeScript scaffold: strict tsconfig, Tailwind v3, react-router-dom v6, Vitest + Testing Library, multi-stage Dockerfile (build → nginx)
- `backend/` — Express 4 + TypeScript scaffold: route stubs for all v1 API endpoints (auth, groups, posts, uploads), Prisma 5 schema with full v1 data model (User, Group, Membership, StatusPost, Acknowledgement), Jest + Supertest, multi-stage Dockerfile
- Documentation foundation: README, AGENTS.md, ADRs (PostgreSQL, Jenkins, no-Kubernetes, React), project spec

---

<!-- New releases added above this line in format: -->
<!-- ## [x.y.z] - YYYY-MM-DD -->
<!-- ### Added / Changed / Fixed / Removed / Security -->
