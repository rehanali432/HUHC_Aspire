# HUHC ASPIRE — PRODUCTION DEPLOYMENT GUIDE

## 1. System Overview & Architecture

HUHC Aspire uses a clean full-stack monorepo architecture powered by a **standalone React + Vite frontend (`client/`)** and a **dedicated Node.js + Express backend (`server/`)** backed by **Prisma ORM**:

- **Frontend (`client/`)**: React 18, TypeScript, Vite 5, React Router v6, Tailwind CSS ("HUHC Humanist Studio" design system)
- **Backend (`server/`)**: Node.js, Express 4, TypeScript, cookie-parser, CORS, JWT auth + RBAC middleware
- **Database (`prisma/`)**: SQLite (default local zero-setup) or PostgreSQL (scalable production) via Prisma ORM
- **Authentication**: Stateless signed HTTP-only JWT cookies (`huhc_auth_token`) with bcrypt password hashing
- **PWA**: Installable web application (`manifest.json`)

---

## 2. Environment Variables Specification

Create a `.env` file in the root directory. Use `.env.example` as a template:

```env
# Database Connection URL
DATABASE_URL="file:./dev.db"

# Session JWT Secret (minimum 32 random characters)
JWT_SECRET="replace-with-a-random-secret-key-at-least-32-chars"

# Backend Server & CORS Configuration
PORT=5000
CORS_ORIGIN="http://localhost:5173"
VITE_APP_NAME="HUHC Aspire"

# Optional if frontend and backend are hosted on separate origins:
# VITE_API_URL="https://api.your-domain.com"
```

---

## 3. Database Initialization & Seeding

```bash
npm install
npx prisma generate
npx prisma db push
node prisma/seed.js
```

Seeded demo accounts:
- Club Head: `head@huhc.org` / `password123`
- Monday Volunteer Lead: `monday.vol@huhc.org` / `password123`
- Tuesday Volunteer Lead: `tuesday.vol@huhc.org` / `password123`

---

## 4. Development & Production Execution

### Development Mode (Concurrent Express + Vite HMR)
```bash
npm run dev
# Express API: http://localhost:5000
# React Vite Frontend: http://localhost:5173
```

### Unified Production Mode (Express Serves API + Built React SPA)
```bash
npm run build
npm start
# Serves both React SPA and Express /api/* routes on http://localhost:5000
```

### Running Regression & Integration Tests
```bash
npm run test:qa
node scripts/test-express-api.js
```
