# ADR-004 — Use React over Vue and Angular

**Date:** June 2026
**Status:** Accepted
**Decider:** Mariam Kallel

---

## Context

Harlo needs a frontend framework. Three main options were considered: React, Vue, and Angular.

---

## Decision

**Use React 18 with TypeScript**, bundled via Vite.

---

## Reasons

**1. Largest ecosystem and community.**
React has the widest adoption of any frontend framework, which translates directly into library availability, community support, answered Stack Overflow questions, and long-term maintenance confidence for an independent project. When a dependency has a framework integration, it's usually React-first.

**2. TypeScript is the meaningful new addition.**
The developer has prior JavaScript/React experience. Moving to TypeScript on a familiar framework provides clear, demonstrable skill progression (type safety, interfaces, generics, strict mode) without the risk of two unfamiliar things slowing delivery simultaneously.

**3. React Native compatibility for future mobile version.**
The product use case (status updates, notifications, photo from a phone) is a natural mobile app. Structuring the React codebase with a clean separation between logic (hooks, API clients) and presentation (JSX components) means the logic layer can be reused in a future React Native version with minimal rework. Vue and Angular do not have this mobile bridge.

**4. Vite for fast development.**
Vite replaces the deprecated Create React App (CRA) and provides significantly faster dev server startup and hot module replacement.

---

## Alternatives Considered

**Vue 3:** Gentler learning curve, arguably cleaner template syntax, good for smaller teams. Rejected because it has no mobile equivalent path comparable to React Native, which matters for the planned mobile extension.

**Angular:** Strongly opinionated, full framework with built-in routing, forms, HTTP, and DI. Good fit for large teams where consistency and convention matter more than flexibility. The ramp-up cost is not proportionate for a solo project where React already covers the need cleanly.

**Next.js (React meta-framework):** Would add SSR/SSG capabilities. Not warranted for v1 — Harlo is an authenticated app with no public-facing SEO pages, so client-side rendering is sufficient. Could be considered in v2 if a public marketing page or landlord dashboard is added.

---

## Consequences

- TypeScript strict mode is enabled from day one — type errors surface early rather than accumulating
- Component-level tests use `vitest` + `@testing-library/react`
- Frontend logic (API clients, hooks) is kept in plain TypeScript modules, not tied to JSX, to preserve future React Native reuse
- Vite chosen over CRA for faster dev server and build times
