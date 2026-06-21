# ADR-001 — Use PostgreSQL over MongoDB

**Date:** June 2026
**Status:** Accepted
**Decider:** Mariam Kallel

---

## Context

Harlo needs a persistent data store. The core data is inherently relational:
- Users belong to Groups (via Membership)
- StatusPosts belong to both a User and a Group
- Acknowledgements reference both a StatusPost and a User

This is a classic many-to-many and one-to-many graph — the kind of data relational databases were designed for.

---

## Decision

**Use PostgreSQL**, via the Prisma ORM.

---

## Reasons

**1. The data model is relational, not document-shaped.**
Forcing this data into MongoDB would mean either embedding documents deeply (leading to data duplication) or doing manual "joins" in application code. Both are anti-patterns for this use case. PostgreSQL's foreign keys, joins, and constraints handle this cleanly and correctly.

**2. Broad enterprise adoption and SQL fluency.**
PostgreSQL is the most widely deployed relational database in production engineering environments. Designing a clean relational schema — foreign keys, normalisation, migrations — is a foundational engineering skill that PostgreSQL rewards more than MongoDB's flexible document model does.

**3. ACID guarantees matter here.**
Status post expiry, group membership changes, and acknowledgements all need to be consistent. PostgreSQL's transaction model gives this by default. MongoDB's document model requires extra care to achieve the same guarantees across multiple documents.

**4. Future AI extensibility.**
PostgreSQL's `pgvector` extension enables vector similarity search within the same database. If Harlo later extends its AI features (e.g. finding similar past conflicts in a building), this removes the need for a second specialised vector database.

**5. Prisma makes the TypeScript integration clean.**
Prisma generates fully-typed query builders from the schema, which pairs naturally with the TypeScript-first stack. It handles migrations with a clean CLI workflow.

---

## Alternatives Considered

**MongoDB:** Flexible schema, easy to iterate early. Rejected because the data is relational, and the document model would work against the grain of Harlo's actual data shape.

**MySQL:** A reasonable relational choice, but PostgreSQL has broader community support, better JSON support (JSONB), and the pgvector extension. No material advantage to MySQL here.

**SQLite:** Good for prototyping but not appropriate for a project intended to be deployed and production-ready.

---

## Consequences

- Schema changes require `prisma migrate dev` discipline rather than freeform document insertion
- Local dev runs Postgres via Docker (docker-compose), which is also how it runs in CI — consistent environment
- Any future v2 features (petsitting matching, multi-tenant org hierarchy) will benefit from the relational model being correct from the start
