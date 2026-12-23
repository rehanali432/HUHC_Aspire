# HUHC ASPIRE — SYSTEM ARCHITECTURE & TECHNICAL SPECIFICATION
**Habitat / Hope / University / Help Club (HUHC) Teaching Continuity & Volunteer Management System**

---

## 1. Executive Summary & Problem Definition

HUHC is an educational non-profit initiative where university volunteers tutor underprivileged students from early childhood through secondary school (**Nursery, LKG, UKG, and Classes 1 through 10**) across both the **CBSE** and **UP Board** curricula.

### The Core Problem: The Volunteer Rotation Breakdown
In university-led volunteer programs, volunteers rotate frequently based on academic schedules (e.g., Monday volunteers differ from Tuesday volunteers, weekend volunteers rotate weekly). Traditionally, this leads to severe educational discontinuity:
- Volunteers have no idea what was taught in the previous session.
- Students are repeatedly taught the same introductory topics or are tested on concepts they never learned.
- Learning struggles (e.g., "Rahul understands addition but is confused by subtraction with borrowing") fall through the cracks because notes are scribbled in paper diaries or lost in fragmented WhatsApp messages.
- Homework assigned on Monday is never checked on Tuesday because the Tuesday volunteer was unaware homework was given.

### The HUHC Solution
HUHC Aspire provides an end-to-end, deterministic **Teaching Continuity Engine**:
1. **Automated Teaching Handovers**: Every session automatically compiles a structured handover report for the next group.
2. **"What Should I Teach Today?" Interface**: When any volunteer meets a student, one click surfaces:
   - Exactly what was taught last session and who taught it.
   - The student's recorded understanding level (Struggling, Developing, Proficient, Mastered).
   - Pending homework and submission status.
   - Immediate next-topic recommendation respecting curriculum prerequisites.
3. **Structured Dual-Board & Foundational Curriculum**: Full hierarchy for foundational grades (Nursery, LKG, UKG) and CBSE and UP Board across Classes 1–10.
4. **Role-Based Security**: Clear demarcation between Club Heads (full governance, assignment approvals, confidential incident access, analytics) and Volunteers (session logging, student tracking, attendance).
5. **AI Teaching Assistant**: Personalized lesson plans, revision suggestions, and worksheet generation grounded strictly in persistent student history.

---

## 2. High-Level Architecture

```mermaid
flowchart TD
    subgraph Client["Client Tier (Web & Mobile PWA)"]
        UI_Head["Club Head Portal\n(Dashboard, Matching, Approvals, Analytics)"]
        UI_Vol["Volunteer Portal\n('What Should I Teach Today?', Session Logging, Homework)"]
        UI_Shared["Shared Components\n(Design System, Auth Guard, Offline Sync Cache)"]
    end

    subgraph AppServer["Application & API Server (Node.js + Express)"]
        Router["Express REST API Routers & Static SPA Server"]
        AuthModule["Auth & RBAC Middleware\n(JWT HTTP-Only Cookies & Role Guards)"]
        
        subgraph CoreServices["Domain Services Engine"]
            ContinuitySvc["Teaching Continuity & Handover Engine"]
            MatchingSvc["Volunteer Matching & Scheduling Engine"]
            CurriculumSvc["CBSE & UP Board Syllabus Engine"]
            AssessSvc["Homework & Assessment Engine"]
            BehaviourSvc["Behaviour & Confidential Incident Engine"]
            GamifySvc["Points, Milestones & Badges Engine"]
            AiSvc["AI Teaching Planner (Gemini SDK / Heuristics)"]
            AnalyticsSvc["Analytics & Reporting Engine (PDF/CSV)"]
        end
    end

    subgraph DataTier["Data Persistence Tier"]
        DB[(Relational Database: SQLite / PostgreSQL)]
        Storage[(Local / Cloud Storage: Resources & Exports)]
    end

    UI_Head --> AuthModule
    UI_Vol --> AuthModule
    AuthModule --> Router
    Router --> CoreServices
    CoreServices --> DB
    CoreServices --> Storage
    AiSvc -.-> ExternalAI["Google Gemini API (Optional External)"]
```

---

## 3. Technology Stack Selection & Rationale

| Layer | Selected Technology | Rationale |
| :--- | :--- | :--- |
| **Frontend** | React 18 + Vite 5 + React Router v6 + TypeScript | Fast client-side routing, clean separation from backend, zero-overhead development HMR, and optimized static production bundles. |
| **Backend API** | Node.js + Express 4 + TypeScript | Dedicated REST API server handling authentication cookies, RBAC middleware, domain engines, and static SPA delivery in production. |
| **Styling & UI** | Tailwind CSS + Lucide Icons + Radix UI | Utility-first responsive design, highly accessible keyboard/screen-reader primitives, zero runtime CSS overhead, native support for light/dark modes. |
| **Database & ORM** | Prisma ORM with SQLite (Local) / PostgreSQL (Production) | Deterministic type safety, automated schema migrations, zero-friction local development without requiring external database servers, 100% cloud migration path (Supabase, Railway, Neon). |
| **Authentication** | Custom Secure JWT / HTTP-Only Session Auth with bcrypt | Full control over role-based authorization (`CLUB_HEAD`, `VOLUNTEER`), tamper-proof tokens, and server-side RBAC guards without vendor lock-in. |
| **AI Integration** | Modular AI Adapter (Google Gemini 1.5/2.0 API + Local Rule Engine Fallback) | Provides intelligent lesson planning and diagnostic difficulty analysis. If no API key is provided, gracefully falls back to deterministic curriculum-tree heuristics. |
| **Export Engine** | `jspdf` / `html2canvas` & `papaparse` | Offline, deterministic generation of student progress cards, attendance logs, and administrative CSV dumps. |
| **PWA & Offline** | Service Worker + LocalStorage / IndexedDB sync | Enables volunteers in low-connectivity urban or rural centers to view today's teaching handover and queue attendance/reports for background sync. |

---

## 4. Role-Based Access Control (RBAC) Matrix

HUHC enforces strict server-side authorization. Permissions are never evaluated solely on the client.

| Module / Operation | Club Head (`CLUB_HEAD`) | Volunteer (`VOLUNTEER`) |
| :--- | :---: | :---: |
| **User Management** (Create/Deactivate Volunteers, Assign Roles) | Full Access | No Access |
| **Student Registration & Archival** | Full Access | View & Edit Profile details only |
| **Group & Schedule Management** | Full Access | View Assigned Groups |
| **Volunteer-Student Assignment Approval** | Approves / Rejects | Requests / Views |
| **Teaching Session Execution** (Attendance, Logging) | Full Access | Full Access for assigned sessions |
| **"What Should I Teach Today?" Interface** | Full Access | Full Access |
| **Session Report Submission & Handover** | Full Access | Full Access |
| **Homework Assignment & Evaluation** | Full Access | Full Access |
| **Weekly / Monthly Test Result Entry** | Full Access | Full Access |
| **Curriculum & Topic Management** | Full Access | Read-Only |
| **General Behaviour Observations** | Full Access | Full Access |
| **Confidential Incident Reports** | Full Access (Create, View, Resolve) | Can Submit; **Cannot** view others' reports |
| **Points & Badge Allocation** | Full Access & Overrides | Can Award Standard Points |
| **Organization Analytics & Exports** | Full Access | Personal/Group View Only |

---

## 5. Teaching Continuity Workflow: The Core Loop

The core value proposition of HUHC is modeled below:

```mermaid
sequenceDiagram
    autonumber
    actor VolA as Monday Volunteer (Group 1)
    participant Sys as Continuity Engine
    participant DB as Relational Database
    actor VolB as Tuesday Volunteer (Group 2)

    Note over VolA, DB: Monday Session Execution
    VolA->>Sys: Start Session (Rahul - Class 4, CBSE)
    Sys->>VolA: Render "What Should I Teach Today?"
    VolA->>Sys: Teaches Math: "Addition with Carrying" & "Subtraction with Borrowing"
    VolA->>Sys: Record Progress: Addition = MASTERED, Subtraction = STRUGGLING
    VolA->>Sys: Assign Homework: "Ex 3.2 Q1-5 (Borrowing subtraction)" Due: Next Session
    VolA->>Sys: Submit Session Report & Sign Off
    Sys->>DB: Store SessionTeachingRecord & Generate TeachingHandover

    Note over DB, VolB: Tuesday Session Execution
    VolB->>Sys: Open Session & Select Rahul
    Sys->>DB: Query Latest TeachingHandover & Pending Homework
    DB-->>Sys: Return Monday Report (Struggling: Subtraction; Pending HW: Ex 3.2)
    Sys-->>VolB: Display Handover Banner: "Needs revision on Subtraction. Check Ex 3.2 homework."
    VolB->>Sys: Evaluate Homework (Partially Done - struggled with zeros)
    VolB->>Sys: Conduct targeted remedial drill on Subtraction
    VolB->>Sys: Record updated level: Subtraction = DEVELOPING
    VolB->>Sys: Submit Tuesday Session Report
    Sys->>DB: Update Continuity Timeline & Syllabus Progress
```

---

## 6. Directory Structure & Code Organization

```
huhc-aspire/
├── prisma/
│   ├── schema.prisma             # Primary Prisma schema & entity definitions
│   └── seed.js                   # Initial seed data (Curriculum, Demo Users, Sample Handover)
├── client/                       # Standalone React 18 + Vite + Tailwind CSS Frontend SPA
│   ├── src/
│   │   ├── components/           # UI atoms & layout shell (AppShell, Sidebar, Navbar, MobileNav)
│   │   ├── context/              # AuthContext & session provider
│   │   ├── lib/                  # apiFetch client wrapper
│   │   ├── pages/                # 18 route pages (/head, /volunteer, /students, /sessions, etc.)
│   │   └── types/                # Shared TypeScript interfaces & enums
│   └── vite.config.ts            # Vite bundler + /api proxy config
├── server/                       # Standalone Node.js + Express + Prisma Backend API
│   ├── src/
│   │   ├── lib/                  # DB singleton, auth JWT helpers, continuity, matching & AI engines
│   │   ├── middleware/           # requireAuth & requireClubHead RBAC middleware
│   │   ├── routes/               # Express REST API routers for every domain module
│   │   └── index.ts              # Express app server + CORS + production SPA static serving
├── scripts/                      # E2E & Express HTTP integration test suites
├── PROJECT_ARCHITECTURE.md       # (This document)
├── DATABASE_SCHEMA.md            # Detailed schema specification
├── FEATURE_ROADMAP.md            # 12-Stage roadmap & acceptance criteria
├── DESIGN_SYSTEM.md              # Visual design language & UI tokens
├── IMPLEMENTATION_STATUS.md      # Live implementation & testing tracker
└── package.json
```

---

## 7. Scalability, Offline Resilience & Security Guarantees

1. **Zero Fake Functionality**: Every dashboard metric, chart, and handover recommendation is backed by a relational database query.
2. **Offline-Capable Teaching Forms**: Critical session forms support client-side caching so session logs are not lost during mobile connectivity drops.
3. **Confidential Incident Isolation**: Incidents tagged with `isConfidential: true` are filtered out at the SQL query level for non-Club-Head roles.
4. **Data Portability**: Clean export capabilities to JSON, CSV, and PDF to prevent organizational data lock-in.
