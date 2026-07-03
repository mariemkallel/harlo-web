# Harlo — Project Specification

**Type:** Solo indie project
**Author:** Mariam Kallel
**Status:** v1 in progress (Week 2 complete — posts backend, frontend auth)
**Last updated:** July 2026

---

## 1. Project Summary

Harlo is a web application for co-living households, apartment buildings, and small residential communities to share short-lived, context-specific status updates with the people they live near, without an awkward face-to-face confrontation.

The core problem: most friction between neighbours and roommates doesn't come from constant, irreconcilable differences. It comes from situational, time-bound needs that never get communicated until frustration builds up. Someone is sick and needs quiet for a weekend. Someone has an exam Thursday morning. Someone's baby finally sleeps through the night if nothing wakes her at 7am. These are reasonable, temporary, and easy to accommodate — if anyone actually says them out loud, early, and without it feeling like a complaint.

Harlo gives people a low-friction way to broadcast a temporary, expiring status to their household or building group ("Quiet hours requested until Sunday 6pm — recovering from surgery"), optionally with a photo or reason, and lets neighbours acknowledge it. A lightweight tone-check, powered by a small NLP model, nudges people away from writing something confrontational before they post it — since the people most likely to need this app are the ones who let frustration build until they snap.

**Target users for the product framing (not necessarily v1 build targets):**
- Property management companies managing tenant experience across units
- Co-living / housemate groups who want lower-friction shared-living communication

**Target users for v1 (what we're actually building):** a single "Group" model that works for either a household of roommates or a small building community. The property-management multi-tenant/org-hierarchy version is an explicit v2+ extension, not part of v1 scope.

---

## 2. Origin & Motivation

Harlo came from a lived experience: years of co-housing across multiple buildings where the friction between neighbours was rarely about irreconcilable differences. It was almost always about small, situational, time-bound needs that never got communicated until frustration had already built up. Someone sick for a weekend who never said anything until they snapped. A light sleeper who only mentioned it after months of cumulative irritation. A neighbour happy to keep an eye on a cat, if only someone had thought to ask.

The existing solutions — group chats, sticky notes on doors, building management portals — either feel too permanent, too passive, or too formal for these everyday moments. Harlo is designed specifically for the temporary and situational: post a time-bound status, let it expire automatically, move on.

The project is scoped as a v1 with clearly separated extension phases so it ships something real before expanding.

---

## 3. Tech Stack

| Layer | Choice | Notes |
|---|---|---|
| Frontend | React 18 + TypeScript | Vite for bundling; TypeScript is the meaningful new addition |
| Backend | Node.js + Express + TypeScript | Familiar framework family, now typed |
| Database | PostgreSQL | Relational data; see ADR-001 |
| ORM | Prisma | Type-safe queries, migrations, pairs naturally with TS |
| File storage | AWS S3 | Status photos, profile images |
| CI/CD | Jenkins | See ADR-002 |
| Containerisation | Docker + docker-compose | Backend, frontend build, Postgres all containerised |
| Orchestration | None (deliberately) | See ADR-003 |
| AI/NLP | Hugging Face Inference API | Pre-submission tone check on status messages |
| Hosting (suggested) | Render, Fly.io, or AWS ECS | Pick based on cost/simplicity once v1 is built |

---

## 4. Key Technical Decisions & Rationale

Full rationale for each decision lives in `docs/decisions/`. Summary:

- **PostgreSQL over MongoDB** — data is relational; see ADR-001
- **Jenkins over GitHub Actions** — pipeline-as-code, self-hosted control; see ADR-002
- **No Kubernetes** — single-service app, complexity not warranted; see ADR-003
- **React over Vue/Angular** — ecosystem, React Native bridge for future mobile; see ADR-004

---

## 5. V1 Scope — Core Feature Set

**In scope for v1:**

1. **Auth** — Email/password signup and login (JWT-based). Email verification can be stubbed/skipped for v1.
2. **Groups** — A user creates or joins a Group via invite code. A user belongs to exactly one active Group in v1 (simplifies the data model; multi-group support is a v2 extension).
3. **Status Posts** — A user creates a Status Post within their group:
   - Message text
   - Category (e.g. Quiet Request, Away/Travel, Need a Favour, General Note)
   - Expiry (defaults per category, user-adjustable — e.g. "until Sunday 6pm")
   - Optional photo upload (S3)
   - Tone-check runs against the message text before submission; if flagged, user sees a gentle inline suggestion and can edit or post anyway (never blocked)
4. **Group Feed** — Members of a group see active (non-expired) status posts in a feed, newest/most-urgent first.
5. **Acknowledgement** — Members can acknowledge a post ("Got it 👍") so the poster can see who's seen it.
6. **Auto-expiry** — Status posts automatically move to an "expired/archived" state once their expiry time passes (scheduled job — node-cron is fine for v1).
7. **Basic notifications** — In-app at minimum (a notification feed/badge); email notification on new post is a nice-to-have, not a blocker.

**Explicitly out of scope for v1** (call these out as "roadmap" in the README, don't build them yet):
- Petsitting/favour request-and-fulfillment matching workflow
- Multi-tenant property management org structure
- Multi-group membership per user
- Push notifications (mobile)
- Payments/billing of any kind
- Admin/moderation tooling beyond basic group creation

---

## 6. Data Model (v1)

Core entities, to be implemented in PostgreSQL via Prisma:

- **User**: id, email, password_hash, display_name, created_at
- **Group**: id, name, invite_code, created_at
- **Membership**: id, user_id (FK → User), group_id (FK → Group), joined_at
- **StatusPost**: id, user_id (FK), group_id (FK), category, message, photo_url (nullable), expires_at, created_at, status (active/expired)
- **Acknowledgement**: id, status_post_id (FK), user_id (FK), created_at

Membership is modelled as its own table even though v1 restricts a user to one active group, so multi-group support in v2 doesn't require a schema rewrite.

---

## 7. API Surface (high-level, v1)

```
POST   /api/auth/signup
POST   /api/auth/login

POST   /api/groups                  (create group, returns invite code)
POST   /api/groups/join             (join via invite code)
GET    /api/groups/me               (current user's group + members)

POST   /api/posts                   (create status post; tone-check runs server-side)
GET    /api/posts                   (active posts for current user's group)
GET    /api/posts/:id
POST   /api/posts/:id/acknowledge
DELETE /api/posts/:id               (poster can cancel early)

POST   /api/uploads                 (S3 pre-signed URL for photo upload)
```

---

## 8. Suggested Build Order

1. **Week 0 (setup):** Repo scaffold, TypeScript config (frontend + backend), Prisma + Postgres running locally via docker-compose, basic Dockerfiles for both services.
2. **Week 1:** Auth (signup/login/JWT), Group create/join, basic protected routes. No styling polish yet.
3. **Week 2:** Status Post CRUD, expiry logic (node-cron scheduled job), Group Feed UI.
4. **Week 3:** S3 photo upload, Acknowledgement feature, basic in-app notifications, UI pass with real styling.
5. **Week 4:** Hugging Face tone-check integration, Jenkinsfile (lint → test → build Docker image → push), deploy v1 somewhere live.
6. **Week 5 (buffer/polish):** README with screenshots/demo GIF, deployed demo link, tests for core flows if time allows.

A live deployed demo plus a clean README is the target. Stop adding scope once the core loop (post → see in feed → acknowledge → auto-expire) works end to end and looks reasonably polished.

---

## 9. Design Principles

- **Product-first, not feature-first.** Every feature in v1 exists because it solves a specific, observable problem in the neighbour communication loop — not because it's technically interesting. The tone-check exists because frustration accumulates silently. Auto-expiry exists because temporary needs shouldn't become permanent grievances.
- **Deliberate stack choices with documented rationale.** Every significant technical decision has an ADR in `docs/decisions/`. The codebase should be navigable by a developer who wasn't there at the start.
- **Incremental, layered delivery.** MVP ships first. Cloud and AI extensions are added as discrete, well-scoped changes — not bundled into a big-bang release. The git history should tell the story of how the product grew.

---

## 10. Roadmap (Post-v1, Not Currently Scheduled)

- Petsitting/favour coordination as its own feature (request, offer, accept flow)
- Multi-tenant property management mode (org → buildings → units → groups)
- SNS/SQS-based notification pipeline instead of in-app-only
- pgvector-based "similar past conflicts" search if the AI angle is worth deepening
- Possible second-service split (tone-check or notification service as its own deployable unit) — natural point to introduce Kubernetes
- React Native mobile version (logic layer is already structured to support this)
