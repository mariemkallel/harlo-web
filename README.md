# Harlo

> Knock before you crank the music. Harlo makes it easy.

Harlo is a web app for co-living households and small residential communities to share short-lived, time-bound status updates with the people they live near — without an awkward face-to-face conversation.

**"Recovering from surgery — quiet hours until Sunday 6pm"**
**"Baby finally sleeping through the night — please no door-slamming before 8am"**
**"WFH today, on calls all afternoon"**

These are reasonable, temporary, easy to accommodate — if anyone actually says them early, calmly, and before frustration builds. Harlo is that channel.

---

## Demo

> 🔗 Live demo: _coming soon_
> 📸 Screenshots: _coming soon_

---

## Features (v1)

- **Group feed** — join a household or building group via invite code; see active status posts from your neighbours
- **Time-bound status posts** — every post has a category and an expiry time; statuses auto-archive when they expire
- **Tone check** — a lightweight NLP model (Hugging Face) flags confrontational messages before they're posted, with a gentle suggestion to rephrase
- **Photo attachments** — attach a photo to a request (stored on AWS S3)
- **Acknowledgements** — neighbours can acknowledge a post so the poster knows who's seen it

---

## Stack

| Layer | Tech |
|---|---|
| Frontend | React 18 + TypeScript (Vite) |
| Backend | Node.js + Express + TypeScript |
| Database | PostgreSQL (via Prisma ORM) |
| File storage | AWS S3 |
| AI / NLP | Hugging Face Inference API |
| CI/CD | Jenkins |
| Containerisation | Docker + docker-compose |

See [`docs/spec.md`](docs/spec.md) for the full specification and [`docs/decisions/`](docs/decisions/) for architecture decision records.

---

## Getting Started

```bash
git clone https://github.com/mariemkallel/harlo-web.git
cd harlo-web
cp .env.example .env        # fill in your values
docker-compose up -d db     # start Postgres
cd backend && npm install && npx prisma migrate dev && npm run dev
cd ../frontend && npm install && npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Project Structure

```
harlo/
├── frontend/          # React + TypeScript
├── backend/           # Node + Express + TypeScript + Prisma
├── docs/
│   ├── decisions/     # Architecture Decision Records
│   └── spec.md        # Full project specification
├── docker-compose.yml
├── AGENTS.md          # Rules for AI coding agents (Claude Code, Copilot, etc.)
└── CHANGELOG.md
```

---

## Architecture Decisions

Key decisions are documented as ADRs in [`docs/decisions/`](docs/decisions/):

- [ADR-001 — PostgreSQL over MongoDB](docs/decisions/ADR-001-postgresql.md)
- [ADR-002 — Jenkins over GitHub Actions](docs/decisions/ADR-002-jenkins.md)
- [ADR-003 — No Kubernetes](docs/decisions/ADR-003-no-kubernetes.md)
- [ADR-004 — React over Vue and Angular](docs/decisions/ADR-004-react.md)

---

## Roadmap

See [`docs/spec.md`](docs/spec.md) for the full v2+ roadmap. Planned extensions include:

- Petsitting / favour coordination flow
- Multi-tenant property management mode (B2B angle)
- SNS/SQS notification pipeline
- pgvector-based similarity search for recurring conflict patterns
- React Native mobile version (logic layer is already structured to support this)

---

## Built With

This project was built using [Claude Code](https://claude.ai/code) as an AI coding agent, with deliberate human-driven architecture decisions, reviewed commits, and structured documentation designed to be both human-readable and agent-parseable. See `AGENTS.md` for how the agent was directed.
