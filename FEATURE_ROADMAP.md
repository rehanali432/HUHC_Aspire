# HUHC ASPIRE — FEATURE ROADMAP & STAGE EXECUTION PLAN
**12-Stage Phased Implementation Guide with Test-Driven Acceptance Gates**

---

## 1. Roadmap Overview & Timeline

The development of HUHC Aspire follows a strictly sequential, test-driven approach. No subsequent stage begins until its predecessor has passed its automated and manual verification requirements.

```mermaid
flowchart LR
    S0["Stage 0: Inspection & Planning"] --> S1["Stage 1: Foundation & App Shell"]
    S1 --> S2["Stage 2: Student & Volunteer Core"]
    S2 --> S3["Stage 3: Groups & Matching Engine"]
    S3 --> S4["Stage 4: Teaching Continuity (Highest Priority)"]
    S4 --> S5["Stage 5: Homework & Assessments"]
    S5 --> S6["Stage 6: Curriculum & AI Planner"]
    S6 --> S7["Stage 7: Classroom Behaviour & Incidents"]
    S7 --> S8["Stage 8: Rewards & Gamification"]
    S8 --> S9["Stage 9: Dashboards & Analytics"]
    S9 --> S10["Stage 10: Notifications & PWA"]
    S10 --> S11["Stage 11: End-to-End QA"]
    S11 --> S12["Stage 12: Deployment & Handover"]
```

---

## 2. Stage Breakdown & Acceptance Gates

### STAGE 0: Project Inspection & Product Planning
- **Goal**: Establish the comprehensive architectural blueprint, relational database design, design system specifications, and implementation tracking mechanism.
- **Key Deliverables**:
  - `PROJECT_ARCHITECTURE.md`
  - `DATABASE_SCHEMA.md`
  - `FEATURE_ROADMAP.md`
  - `DESIGN_SYSTEM.md`
  - `IMPLEMENTATION_STATUS.md`
- **Acceptance Gate**:
  - Full codebase inspection completed.
  - All five planning documents generated and validated against user specifications.

---

### STAGE 1: Foundation & Application Shell
- **Goal**: Initialize the Next.js full-stack application, configure Tailwind CSS and the HUHC design system, set up Prisma ORM with SQLite database connectivity, and implement robust JWT/Session authentication with Role-Based Access Control (`CLUB_HEAD` vs. `VOLUNTEER`).
- **Key Deliverables**:
  - Next.js 14 App Router project setup with TypeScript.
  - Prisma ORM initialization, schema compilation, and database connectivity test.
  - Authentication endpoints: `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`.
  - Server-side RBAC middleware and client route guards.
  - App Shell: Responsive navigation (desktop sidebar, mobile bottom/drawer navigation), header with user profile menu, breadcrumbs, theme provider, and toast notifications.
  - Dual Home Dashboards: Distinct views for Club Head and Volunteer.
- **Acceptance Gate**:
  - Club Head and Volunteer can both log in with appropriate demo credentials.
  - Volunteers attempting to access `/head/*` routes are denied with 403 Forbidden.
  - Database queries execute successfully against local SQLite.
  - Zero compilation or hydration errors.

---

### STAGE 2: Student & Volunteer Management
- **Goal**: Full lifecycle management of students (Nursery, LKG, UKG, and Classes 1–10, CBSE/UP Board, school, guardian contact) and volunteers (availability, subjects, workload limits).
- **Key Deliverables**:
  - Student registration multi-step modal/form with validation (preventing duplicate registration numbers).
  - Student directory with live search, filters (Nursery, LKG, UKG, Class 1–10, CBSE vs. UP Board, gender, academic level), and pagination.
  - Detailed Student Profile view (demographics, preferences, attendance summary, historical notes).
  - Volunteer registration and profile management (subjects taught, preferred classes, day/time availability slots, max hours/week).
  - Student–Volunteer preference engine (recording preferred teaching styles and language preferences).
  - Soft-delete / archival workflow for graduated or inactive students.
- **Acceptance Gate**:
  - New student created and visible in directory.
  - Duplicate registration numbers rejected with meaningful validation errors.
  - Volunteer availability slots persisted and queryable.
  - Access permissions verified: Volunteers cannot delete student records.

---

### STAGE 3: Groups, Scheduling & Volunteer Matching
- **Goal**: Model weekly recurring volunteer groups, manage memberships, assign leaders, and implement the intelligent Student–Volunteer matching engine.
- **Key Deliverables**:
  - Volunteer Group Management (create groups e.g. "Monday Morning Scholars", assign day of week, time window, max capacity, and group leader).
  - Group Student Roster (link students to groups for recurring schedules).
  - Volunteer Workload Management (tracks hours assigned vs. max weekly capacity).
  - Scheduling Conflict Detector (prevents assigning a volunteer to overlapping sessions across different groups).
  - Unassigned Student Identification view (flags students with no active group or tutor).
  - Intelligent Matching Recommendation Engine: Scores volunteer-student pairs based on:
    - Subject compatibility (volunteer teaches Math; student needs Math).
    - Class compatibility (volunteer prefers Class 1-5; student in Class 4).
    - Time availability overlap.
    - Continuity score (prioritizing previously successful pairings).
  - Club Head Assignment Approval Workflow (Club Head can approve or reject proposed pairings).
- **Acceptance Gate**:
  - Group created with leader and members.
  - Conflict detector prevents assigning volunteer to two groups at the same hour.
  - Matching recommendation calculates compatibility percentage accurately.
  - Club Head approval state updates pairing status from `PENDING_APPROVAL` to `APPROVED`.

---

### STAGE 4: Teaching Sessions & Continuity System (HIGHEST PRIORITY)
- **Goal**: The fundamental operational heart of HUHC. Complete teaching session lifecycle, automated handovers, and the **"What Should I Teach Today?"** dashboard interface.
- **Key Deliverables**:
  - Teaching Session Runner: Launch live session, record volunteer attendance and student attendance.
  - Granular Session Progress Logger:
    - Subject and chapter taught.
    - Specific topics covered.
    - Understanding Level: **STRUGGLING**, **DEVELOPING**, **PROFICIENT**, **MASTERED**.
    - Specific difficulties noted (e.g., "Carrying over zeroes").
    - Strengths noted.
    - Homework assigned and due date.
    - Next recommended topic.
  - **"What Should I Teach Today?" Interface**:
    - Select or search any student.
    - Instantly displays the last session's handover summary.
    - Highlights current struggles requiring revision before advancing.
    - Displays pending homework and completion status.
    - Prominently displays recommended next topic.
  - Session Report submission with automated handover compilation into `TeachingHandover` table.
- **Mandatory Acceptance Scenario (The Rahul Verification Test)**:
  1. *Monday Session*: Monday group opens Rahul's profile (Class 4, CBSE).
  2. Volunteer logs teaching Mathematics: "Addition with carrying" and "2-Digit Subtraction with borrowing".
  3. Rahul is marked: Addition = **MASTERED**, Subtraction = **STRUGGLING** (note: "Struggles when subtracting from zero").
  4. Homework assigned: "Ex 3.2 Questions 1-5" due Tuesday.
  5. Monday session report is submitted.
  6. *Tuesday Session*: Tuesday group logs in and opens Rahul's profile.
  7. Tuesday group sees the exact handover report: "Addition mastered; struggles with subtraction borrowing across zeroes. Homework Ex 3.2 pending."
  8. Recommended next lesson automatically suggests: "Revise subtraction borrowing drills before moving to word problems."
  9. Zero external communication needed between Monday and Tuesday volunteers.
- **Acceptance Gate**:
  - The entire Rahul scenario executes and passes against the database.
  - Handover data persists and is reflected immediately in the Tuesday group's view.

---

### STAGE 5: Homework, Feedback & Student Assessments
- **Goal**: Full lifecycle tracking of student homework assignments, session-by-session homework grading, and standardized test result logging.
- **Key Deliverables**:
  - Homework Manager: List, filter (Pending, Submitted, Evaluated, Overdue).
  - Homework Evaluation Modal: Volunteer marks completion (`NOT_DONE`, `PARTIALLY_DONE`, `FULLY_DONE`), assigns marks, and leaves constructive feedback.
  - Homework continuity: Unsubmitted homework automatically cascades as overdue in the next session.
  - Diagnostic & Periodic Assessments: Weekly tests, monthly unit tests, and chapter assessments.
  - Gradebook view: Record test scores, percentage calculations, strengths, and remediation requirements.
  - Student Academic History: Longitudinal charts showing test score progression over time.
- **Acceptance Gate**:
  - Assigned homework displays on the student profile.
  - Homework evaluation updates completion rating and student record.
  - Test result recording updates the student's longitudinal performance graph.

---

### STAGE 6: Curriculum & AI Teaching Planner
- **Goal**: Pre-seed the full foundational (Nursery, LKG, UKG) and CBSE and UP Board curriculum structures for Classes 1–10, link student progress to syllabus nodes, and integrate AI lesson planning.
- **Key Deliverables**:
  - Curriculum Hierarchy Engine: Board -> Grade Level (Nursery, LKG, UKG, Class 1-10) -> Subject -> Chapter -> Topic -> Learning Objectives.
  - Topic Prerequisites Graph (prevents jumping to advanced topics before prerequisites are addressed).
  - Student Syllabus Tracker: Visual progress bar per subject, marking topics as `NOT_STARTED`, `IN_PROGRESS`, `NEEDS_REVISION`, or `MASTERED`.
  - AI Teaching Planner Service:
    - Modular adapter connecting to Gemini API (with fallback heuristic rules).
    - Personalized Lesson Plan Generator: Generates 30-minute structured plans tailored to the student's current understanding level and recorded struggles.
    - Practice Question Generator: Generates 5 tailored practice questions (2 easy confidence-builders, 2 core, 1 challenge).
    - Homework Recommender.
  - Volunteer Approval Gate: Volunteers can review, modify, or regenerate AI suggestions before applying them.
- **Acceptance Gate**:
  - Complete curriculum data seeded for CBSE and UP Board.
  - AI planner incorporates student's actual previous struggles into the generated prompt.
  - If AI service is disconnected or offline, fallback generator produces valid lesson templates without system error.

---

### STAGE 7: Classroom Behaviour & Engagement Management
- **Goal**: Provide constructive, non-punitive tracking of student engagement, positive reinforcement, and a strictly isolated confidential incident reporting system.
- **Key Deliverables**:
  - Behaviour Observation Logger: Fast, 1-click recording of positive actions (active participation, peer assistance, improved focus, homework consistency).
  - Engagement Tracker: 1-to-5 star rating of student engagement per session.
  - Positive Reinforcement Engine: Logs praise, encouragement strategies, and classroom management suggestions.
  - Confidential Incident Reporting System:
    - Secure form for sensitive concerns (bullying, distress, external hardship, severe safety issues).
    - Strict RBAC isolation: Incident details are visible **only** to users with role `CLUB_HEAD`.
    - Volunteers can submit an incident report but cannot browse existing confidential logs.
    - Incident resolution tracking and Club Head action notes.
- **Acceptance Gate**:
  - Volunteer logs a positive observation: immediately reflects on student profile.
  - Volunteer submits a confidential incident report: report is stored securely.
  - Testing with volunteer login verifies that confidential reports API returns 403 / empty set.
  - Club Head logs in and can view, review, and mark the incident resolved.

---

### STAGE 8: Rewards, Motivation & Badges
- **Goal**: Gamification engine focused on effort, persistence, peer cooperation, and incremental improvement rather than raw academic ranking.
- **Key Deliverables**:
  - Points Ledger: Award points across categories (`ATTENDANCE`, `HOMEWORK`, `ACADEMIC_IMPROVEMENT`, `POSITIVE_BEHAVIOUR`, `CONSISTENCY`, `PEER_HELP`).
  - Badge System: Pre-configured achievement badges (e.g., "Homework Hero", "Math Adventurer", "Consistent Scholar", "Team Champion").
  - Automated Badge Triggers (e.g., awarding "Homework Hero" after 5 consecutive completed homework assignments).
  - Leaderboards: Weekly and monthly effort-based leaderboards with CBSE / UP Board and Class filters.
  - Certificate Generator: Generates printable / PDF certificates of appreciation signed by the Club Head.
  - Administrative Point Adjustment: Club Head can adjust or audit point allocations with reason logging.
- **Acceptance Gate**:
  - Awarding points immediately updates student total and ledger history.
  - Hitting badge thresholds triggers automated badge award.
  - Printable certificate renders cleanly with student name and achievement.

---

### STAGE 9: Dashboards & Organization Analytics
- **Goal**: Unify all data into comprehensive, actionable analytics dashboards for Club Heads and Volunteers.
- **Key Deliverables**:
  - Club Head Strategic Dashboard:
    - Overall attendance trends (student vs. volunteer).
    - Syllabus completion rates by Class and Board (CBSE vs. UP Board).
    - At-risk students identification (frequent absences or persistent "Struggling" status).
    - Volunteer workload distribution.
    - Active vs. unassigned students.
  - Volunteer Operational Dashboard:
    - Today's assigned group and scheduled students.
    - Pending session reports requiring submission.
    - Homework awaiting evaluation.
  - Class-wise & Subject-wise comparison charts.
  - Zero Fake Metrics: Every chart and metric is powered by Prisma aggregation queries.
- **Acceptance Gate**:
  - Analytics accurately reflect newly created test sessions, attendance, and homework records.
  - Board filter correctly isolates CBSE and UP Board data.

---

### STAGE 10: Notifications, Advanced Tools & PWA
- **Goal**: In-app alerts, session reminders, administrative announcements, general knowledge module, and export capabilities.
- **Key Deliverables**:
  - In-app Notification Center: Real-time badge counter and notification dropdown (session reminders, pending reports, overdue homework).
  - Administrative Announcements broadcast board.
  - Learning Resource & Worksheet Library: Upload and download CBSE/UP Board guides, practice sheets, and GK cards.
  - General Knowledge (GK) Module: Daily educational facts and quiz prompts.
  - PDF & CSV Export Engine: Export student rosters, attendance sheets, and academic progress reports.
  - Progressive Web App (PWA) Manifest & Service Worker: Installable on Android and iOS mobile devices for field volunteers.
- **Acceptance Gate**:
  - Notification triggers when a session report is left unsubmitted for > 2 hours.
  - CSV export downloads clean, well-formatted tabular data.
  - PWA manifest validates without warnings in Lighthouse/DevTools.

---

### STAGE 11: Complete Quality Assurance & Regression Testing
- **Goal**: Full-spectrum test cycle across all functional domains, security boundaries, mobile viewports, and edge cases.
- **Key Deliverables**:
  - Automated end-to-end test suite covering the entire Rahul continuity workflow.
  - Role-based security penetration check (attempting unauthorized reads/writes on confidential incidents and admin endpoints).
  - Mobile responsiveness audit (iPhone, Android, tablet viewports).
  - Form validation and empty state audits.
- **Acceptance Gate**:
  - 100% of integration test scenarios pass.
  - Zero critical console errors or unhandled promise rejections.

---

### STAGE 12: Deployment & Handover
- **Goal**: Production packaging, database migration scripts, environment documentation, and user manuals.
- **Key Deliverables**:
  - Production build verification (`npm run build`).
  - Database migration script and seeding documentation.
  - Comprehensive `.env.example` file.
  - Club Head Administrator Guide & Volunteer User Manual.
  - Final project completion audit report.
- **Acceptance Gate**:
  - Production build succeeds cleanly.
  - Application runs in production mode without external dependencies.
