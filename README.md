# Support Ticket Helpdesk

A full-stack IT Support Ticket Helpdesk built with **Java / Spring Boot 3**, **React (Vite + Tailwind CSS)**, **PostgreSQL 16**, **Flyway**, and **Apache Kafka**.

## Features & Architecture
- **Backend (`backend/`):** REST API enforcing ticket lifecycle transitions (`OPEN -> IN_PROGRESS -> RESOLVED -> CLOSED` and `RESOLVED -> IN_PROGRESS`), agent assignment rules, and comment restrictions on `CLOSED` tickets.
- **Event-Driven Audit Log (`Kafka`):** Status transitions emit `ticket.status_changed` events consumed asynchronously to persist immutable audit records in `ticket_history`.
- **Database (`PostgreSQL + Flyway`):** Managed via versioned SQL migrations (`V1__init_schema.sql`).
- **Frontend (`frontend/`):** Responsive React dashboard with summary KPI cards, filtering, pagination, ticket detail actions, comments, and Kafka audit history timeline.

## Quick Start (Docker Compose)
1. Copy environment variables:
   ```bash
   cp .env.example .env
   ```
2. Build and start all services (`postgres`, `kafka`, `backend`, `frontend`):
   ```bash
   docker compose up --build -d
   ```
3. Access the app:
   - **Frontend UI:** `http://localhost:3000`
   - **Swagger API Docs:** `http://localhost:8080/swagger-ui/index.html`

## AI Usage Disclosure
AI tools were used during development to assist with scaffolding configurations, test cases, and Docker/CI workflows. All application code, domain rules, Kafka flows, and UI components were reviewed, typed, and verified end-to-end.
