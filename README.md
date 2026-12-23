# HUHC Aspire — Teaching Continuity & Volunteer Management Platform

**Help Us to Help the Child (HUHC)** — An educational operations platform designed to eliminate teaching discontinuity across rotating university volunteer schedules (supporting **Nursery, LKG, UKG, and Classes 1–10** across **CBSE** and **UP Board**).

---

## Architecture Overview

HUHC Aspire is organized as a clean full-stack TypeScript monorepo:

- **`client/` — Standalone React 18 + Vite Frontend SPA**
  - Built with React 18, TypeScript, React Router v6, Tailwind CSS, and Lucide icons.
  - Designed using the warm, readable **HUHC Humanist Studio** design system (`#FBFBFA` canvas, navy controls, amber pedagogical callouts).
- **`server/` — Standalone Node.js + Express Backend**
  - RESTful Express API server (`PORT=5000`) with JWT HTTP-only cookie authentication, strict server-side RBAC middleware (`CLUB_HEAD` vs `VOLUNTEER`), Prisma ORM queries, and domain engines (`continuity-engine`, `matching-engine`, `ai-service`).
  - Serves the compiled `client/dist/` bundle cleanly in production.
- **`prisma/` — Relational Schema & Seed Data**
  - SQLite (`prisma/dev.db`) for zero-friction local execution, with PostgreSQL compatibility for cloud deployment.

---

## Quick Start

```bash
# 1. Install workspace dependencies & generate Prisma Client
npm install
npx prisma generate

# 2. Configure environment variables
cp .env.example .env

# 3. Push schema and seed initial data (Foundational + Classes 1–10 + Rahul handover scenario)
npx prisma db push
node prisma/seed.js

# 4. Run development servers (Express API on :5000 + Vite React HMR on :5173)
npm run dev
```

Or build and run unified production mode:
```bash
npm run build
npm start
```

---

## Demo Accounts

- **Club Head**: `head@huhc.org` / `password123`
- **Monday Volunteer**: `monday.vol@huhc.org` / `password123`
- **Tuesday Volunteer**: `tuesday.vol@huhc.org` / `password123`

---

## Verification

```bash
node scripts/test-e2e-suite.js
node scripts/test-express-api.js
```

---

## Repository History Note

> **Note:** The application design, incremental implementation across all stages, Vite + Express architecture migration, and local verification were completed beforehand. The modular commit history in this repository was subsequently organized and added cleanly when publishing the completed codebase to GitHub.

