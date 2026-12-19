# CareerOS Production Architecture Blueprint

When you are ready to graduate CareerOS from its local-first PWA into your flagship full-stack portfolio deployment, this directory maps directly to your target stack:

- **Frontend:** Next.js App Router + TypeScript + Tailwind CSS + shadcn/ui + Framer Motion (port the views from `../js/views/*` directly as React Server/Client components)
- **Backend:** Java 21 + Spring Boot 3 + Spring Security (JWT + OAuth2) + Spring AI + Spring Data JPA
- **Data:** PostgreSQL 16 (`pgvector` ready) + Redis 7 (cache & rate limiting) + Qdrant (RAG vector store)
- **Observability:** Prometheus + Grafana + OpenTelemetry correlation IDs
- **Deployment:** Docker Compose → GitHub Actions CI/CD → AWS (ECS/RDS/S3)

## Files
- `docker-compose.yml` — Local PostgreSQL, Redis, Qdrant, Prometheus & Grafana stack
- `schema.sql` — Normalized relational PostgreSQL schema covering users, roadmap DAG, journals, patches, tasks, analytics, projects, interviews, and notes
- `backend-starter/JournalAdaptationController.java` — Clean Spring Boot + Spring AI REST endpoint skeleton

## Run Infrastructure Locally
```bash
docker compose -f architecture/docker-compose.yml up -d
```
