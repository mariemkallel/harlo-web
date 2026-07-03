# Changelog

All notable changes to Harlo will be documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).
Versioning follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).
Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/) — the structured format that makes this changelog auto-generatable from git history.

---

## [Unreleased]

### Added (Week 3 — In-app notifications)
- `Notification` model — recipient (`userId`), actor (`actorId`), `postId`, `type` (`NEW_POST` | `POST_ACKNOWLEDGED`), `read` flag
- Creating a post notifies every other member of the group; acknowledging a post notifies the poster
- `GET /api/notifications` — latest 50 notifications for the current user plus an unread count
- `POST /api/notifications/:id/read` and `POST /api/notifications/read-all` — mark notifications as read
- `NotificationBell` component in the dashboard header — unread badge, dropdown feed, polls every 20s
- 6 new integration tests (notifications routes); full suite now 30 tests

### Added (Week 2 — Posts backend)
- `POST /api/posts` — create a status post (message, category, expiresAt, optional photoUrl); tone-check runs server-side before every post
- `GET /api/posts` — list active posts for the current user's group, ordered soonest-expiring first
- `GET /api/posts/:id` — fetch a single post; returns 404 if the post belongs to a different group
- `POST /api/posts/:id/acknowledge` — mark a post as seen (idempotent upsert; poster cannot acknowledge their own post)
- `DELETE /api/posts/:id` — poster can delete their own post early; returns 403 for anyone else
- `expiry-job` — `node-cron` task running every minute, flips `status: ACTIVE → EXPIRED` on posts past their `expiresAt`
- `tone-check-service` — stub always returning `{ flagged: false }`; Hugging Face Inference API wired in Week 4
- 10 new integration tests (posts routes); full suite now 24 tests

### Added (Week 1 — Frontend auth)
- `/signup` page — name/email/password form; on success redirects to `/login` (not auto-logged-in)
- `/login` page — email/password form; shows green confirmation banner when arriving from signup
- `AuthContext` + `AuthProvider` — JWT and user persisted to `localStorage` (`harlo_token`, `harlo_user`)
- `ProtectedRoute` — redirects unauthenticated users to `/login`
- Dashboard placeholder at `/` — shows user display name and logout button
- `api/auth.ts` — typed `fetch` wrappers for signup and login against the backend's `{data}/{error}` shape

### Added (Week 0 — Backend auth & groups + scaffold)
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
