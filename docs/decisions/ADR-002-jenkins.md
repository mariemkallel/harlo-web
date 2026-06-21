# ADR-002 — Use Jenkins over GitHub Actions

**Date:** June 2026
**Status:** Accepted
**Decider:** Mariam Kallel

---

## Context

Harlo needs a CI/CD pipeline to automate linting, testing, Docker image builds, and deployment. Two realistic options were evaluated: Jenkins and GitHub Actions.

---

## Decision

**Use Jenkins**, with a `Jenkinsfile` in the root of the repository defining the pipeline stages.

---

## Reasons

**1. Pipeline-as-code, checked into the repo.**
A `Jenkinsfile` lives alongside the application code in version control. The full pipeline — stages, conditions, environment — is explicit, reviewable, and changes to it go through the same PR process as application code. This is a meaningful engineering property, not a managed abstraction hidden in a UI.

**2. Self-hosted control.**
Jenkins runs on infrastructure you own. For a project that containerises everything and deploys to its own cloud environment, having CI/CD on the same footing (self-hosted, Dockerised) is architecturally consistent. There are no per-minute costs, no vendor-imposed runner limits, and no external dependency on a SaaS CI platform.

**3. Mature ecosystem for complex pipelines.**
Jenkins has a deep plugin ecosystem and decades of production use. For pipelines that go beyond simple lint/test/deploy — custom Docker registries, multi-environment promotion, integration with on-premises tooling — Jenkins has more surface area than GitHub Actions.

---

## Alternatives Considered

**GitHub Actions:** Better default for solo projects — no server, YAML config, zero infrastructure to manage. The right choice when CI/CD setup time is the constraint. May be adopted in future projects where velocity matters more than pipeline control.

**GitLab CI:** Not applicable — repository is hosted on GitHub.

**CircleCI / Buildkite:** No clear architectural advantage over Jenkins for this use case.

---

## Pipeline Stages (planned)

```
Lint → Test → Build Docker image → Push to registry → Deploy
```

Each stage is a discrete step in the Jenkinsfile. A failed lint or test stage blocks all downstream stages.

---

## Consequences

- Jenkins server needs to be self-hosted or provisioned (a Dockerised Jenkins instance works well for this)
- More setup time than GitHub Actions upfront, but the Jenkinsfile is a readable, version-controlled artefact that explains the pipeline to any contributor without needing to navigate a UI
