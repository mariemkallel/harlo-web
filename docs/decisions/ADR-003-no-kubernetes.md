# ADR-003 — No Kubernetes

**Date:** June 2026
**Status:** Accepted
**Decider:** Mariam Kallel

---

## Context

Harlo is containerised using Docker. The question arose whether to add Kubernetes for container orchestration.

---

## Decision

**Do not use Kubernetes for v1.** Deploy via Docker containers to a simple hosting target (AWS ECS, Render, or Fly.io).

---

## Reasons

**1. Kubernetes solves problems Harlo does not have.**
K8s is designed for orchestrating multiple services across multiple nodes, with concerns like service discovery, auto-scaling, rolling deployments, and self-healing. Harlo v1 is one backend service, one frontend build, and one database. There is no multi-service orchestration problem to solve.

**2. Complexity without proportionate benefit.**
Adding K8s to a single-service app means maintaining Deployment manifests, Services, ConfigMaps, and cluster infrastructure for no operational gain. The engineering principle here is straightforward: use the simplest tool that solves the actual problem. When Harlo has multiple independently-deployable services, that calculus changes.

**3. The containerised foundation is already K8s-ready.**
Because Harlo uses Docker and docker-compose throughout, moving to Kubernetes later would require writing Deployment and Service manifests — not a rewrite. The architectural decision to containerise everything now explicitly preserves this option without paying the cost upfront.

---

## When Kubernetes Would Make Sense

The natural trigger would be when Harlo has genuinely separate services: for example, if the tone-check feature were extracted into its own independently-deployable inference service, and the notification system became a separate consumer of a message queue. At that point, there would be real multi-service orchestration to manage, and K8s would be a proportionate tool. That is a v2+ consideration.

---

## Alternatives Considered

**AWS ECS (Fargate):** Managed container orchestration without the K8s complexity. Appropriate for v1 if AWS is the deployment target.

**Render / Fly.io:** Even simpler — push a Docker image and it runs. Good for getting a live deployment up quickly. Can always migrate to ECS later.

**Kubernetes (rejected for v1):** Documented here so any future contributor understands this was a deliberate choice, not an oversight.

---

## Consequences

- Deployment is simpler and faster to set up for v1
- No K8s YAML manifests in the repo (intentional)
- The README and this ADR explicitly document the decision so it reads as informed judgment, not a gap
