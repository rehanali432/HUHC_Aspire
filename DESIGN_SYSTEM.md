# HUHC ASPIRE — DESIGN SYSTEM & VISUAL SPECIFICATION
## "HUHC Humanist Studio" Visual Identity

---

## 1. Design Direction & Philosophy

HUHC Aspire is designed as an educational operations and teaching continuity platform that feels **clean, warm, welcoming, intelligent, professional, calm, and human**.

### Avoided AI SaaS Anti-Patterns
- ❌ Saturated, neon gradient background banners.
- ❌ Box-in-a-box syndrome with nested card borders.
- ❌ Pitch-black sidebar contrast against bright white cards.
- ❌ Heavy, bulky, neon pill badges for micro-states.
- ❌ Cartoonish trophies and saturated gamification podiums.

### Adopted Humanist Studio Principles
- ✅ **Warm Off-White Canvas (`#FBFBFA`)**: Reduces eye fatigue during multi-hour volunteer sessions.
- ✅ **Hairline Stone Borders (`#E7E5E4`, `border-stone-200/80`)**: Subtle structural division without visual noise.
- ✅ **Editorial Hierarchy**: Warm serif display typography (`Merriweather` / `Playfair Display`) combined with crisp sans-serif body (`Inter` / `Geist`) and monospace metadata.
- ✅ **Restrained Pedagogical Color System**: Colors signify pedagogical status rather than decoration.

---

## 2. Color Palette & Pedagogical Tokens

### Core Neutral Scale
| Token | Hex | Tailwind Class | Application |
| :--- | :--- | :--- | :--- |
| `canvas` | `#FBFBFA` | `bg-[#FBFBFA]` | Main application canvas background |
| `surface` | `#FFFFFF` | `bg-white` | Card and modal surfaces |
| `surface-subtle` | `#F5F5F4` | `bg-stone-50` | Table headers, secondary containers, input backings |
| `border` | `#E7E5E4` | `border-stone-200/80` | Card borders, dividers, table hairline borders |
| `ink-primary` | `#0F172A` | `text-stone-900` | Display headings, student names, primary text |
| `ink-secondary` | `#57534E` | `text-stone-600` | Subtitles, instructions, secondary body text |
| `ink-muted` | `#A8A29E` | `text-stone-400` | Timestamps, roll IDs, helper hints |

### Pedagogical Understanding Taxonomy Tokens
Used universally across student profiles, continuity handovers, and session records:

| Understanding Tier | Meaning | Token Classes |
| :--- | :--- | :--- |
| `STRUGGLING` | Identifies concept friction; requires immediate handover focus. | `bg-rose-50 text-rose-800 border-rose-200/80` |
| `DEVELOPING` | Grasps fundamentals with volunteer guidance; needs practice drills. | `bg-amber-50 text-amber-800 border-amber-200/80` |
| `PROFICIENT` | Solves problems independently; ready for core curriculum tasks. | `bg-sky-50 text-sky-800 border-sky-200/80` |
| `MASTERED` | Demonstrates complete fluency; can mentor peers. | `bg-emerald-50 text-emerald-800 border-emerald-200/80` |

---

## 3. Typography System

- **Display & Section Titles**: `font-serif font-bold tracking-tight text-stone-900`
- **Body & Controls**: `font-sans text-stone-800 text-xs sm:text-sm`
- **Metadata & Identifiers**: `font-mono text-[11px] text-stone-500`

---

## 4. Component Standards

### AppShell & Navigation
- **Sidebar**: Light stone sidebar (`bg-stone-50/90 border-r border-stone-200/80`) with grouped operational sections (`Operations`, `Student Academics`, `Community & Culture`, `Administration`).
- **Navbar**: Clean breadcrumb trail, quick amber "What to Teach?" action pill, notification popover, and profile pill.
- **Mobile Navigation**: Bottom bar for fast thumb-reach during classroom sessions (`Home`, `Students`, `Teach`, `Sessions`, `Tools`).

### Cards & Tables
- **Card**: Flat white surface, hairline border (`border-stone-200/80`), subtle padding (`p-5`), divider lines (`border-stone-100`).
- **Table**: Understated header (`bg-stone-50/70 border-b border-stone-200`), comfortable vertical padding (`py-3`), hover state (`hover:bg-stone-50/60`).

### Badges & Buttons
- **Badge**: Compact micro-pill (`text-[10px] sm:text-[11px] px-2 py-0.5 rounded font-medium border`).
- **Button**: Crisp slate and stone variants with warm focus rings (`focus:ring-stone-400 focus:outline-none`).

---

## 5. Screen Inventory & Route Coverage

All 23 application routes adhere to this visual standard:
1. `/` — Intelligent role redirect
2. `/login` — Humanist workspace login with 1-click demo profiles
3. `/head` — Club Head operations dashboard with prioritized Action Inbox
4. `/volunteer` — Volunteer tutor dashboard with daily cohort agenda
5. `/students` — Student directory with multi-stage filters (Foundational Nursery-UKG, Primary, Secondary)
6. `/students/[id]` — 8-tab comprehensive student academic profile
7. `/volunteers` — Volunteer roster with weekly workload capacity meters
8. `/groups` — Weekly recurring cohort scheduler and roster editor
9. `/matching` — Student-volunteer compatibility pairing radar and approval queue
10. `/sessions` — Live session runner and teaching log
11. `/sessions/what-to-teach` — Zero-loss pedagogical handover briefing memo
12. `/homework` — Practice assignment manager with inline evaluation
13. `/curriculum` — Dual-board syllabus hierarchy and AI 30-minute lesson planner
14. `/assessments` — Diagnostic test creator and gradebook results entry
15. `/behaviour` — Engagement logging and isolated confidential safety vault
16. `/rewards` — Effort standings, achievement badges catalog, and printable certificate canvas
17. `/analytics` — Empirical metrics, understanding distribution, and CSV export
18. `/tools` — Broadcast notices, Daily GK warm-up, and worksheet library
19. `/unauthorized` — Graceful access-denied state
20-23. API endpoints — Fully tested backend service layer
