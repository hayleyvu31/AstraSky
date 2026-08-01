# AstraSky — Implementation Plan
### Workshop 8 Final Exam · Initial AI plan + human reviews, corrections & updates

**Lead engineer / product designer:** Hayley Vu  
**Primary vibe-coding environment:** Cursor (Antigravity-class agent orchestration)  
**App:** AstraSky — international flight booking with SQLite persistence  

This document intentionally preserves the **original AI-generated plan (Part A)** and shows **manual critical review and evolution (Parts B–D)**. The plan was **not accepted blindly**.

---

## Submission links (fill before PDF submit)
| Deliverable | Link |
|-------------|------|
| YouTube demo (≤ 2:30) | _paste URL_ |
| Live deployment | _paste URL_ |
| GitHub repository | _paste URL_ |

---

## Part A — Initial AI-Generated Plan (v0 · pre-code)

> Generated on request before application source. Goal: Next.js + Tailwind + Lucide + persistent SQLite booking app with a carbon-offset differentiator.

### A1. Product summary (AI draft)
- Glassmorphism **dark** theme  
- Side-by-side search filters + flight results  
- Real-time seat availability  
- Integrated CO₂ footprint + optional **$12 Green Carbon Offset**  
- Persistent SQLite bookings  

### A2. Stack (AI draft)
| Layer | Choice |
|-------|--------|
| Framework | Next.js App Router |
| UI | Tailwind CSS + Lucide Icons |
| Database | SQLite via `better-sqlite3` (file-backed) |
| Seed | `seed.js` → **12** international routes (≥10 required) |

### A3. Proposed files (AI draft)
`package.json`, `seed.js`, `prompt_log.txt`, `lib/db.ts`, `app/api/flights`, `app/api/bookings`, `globals.css`, `layout.tsx`, `page.tsx`, `Navbar`, `SearchFilters`, `FlightCard`, `BookingModal`, `TicketConfirmationModal`, `MyBookingsModal`.

### A4. AI verification draft
Seed DB → TypeScript build → manual filter/book/seat-decrement/boarding-pass checks.

---

## Part B — Human Engineering Reviews (critical edits)

### B1 · Pre-build lead-engineer modifications
*Inserted into the plan before coding.*

1. **Persistence:** Confirm file-backed `astrasky.db` — reject in-memory SQLite.  
2. **Sticky search:** Left filters remain usable while scrolling results (later evolved into pill + expandable panel for light UI).  
3. **Validation:** Non-empty name, valid email, live overbooking protection.

### B2 · Debug-driven corrections
| Failure | Human correction |
|---------|------------------|
| Seed FK when clearing flights | `DELETE bookings` before `DELETE flights` |
| Home 404 / `_not-found` | Extract `lib/types.ts`; avoid bundling native SQLite into client; healthy restart |
| Flex-date only highlighted | Pass `date` into flights API; retarget departure + dynamic fare |

### B3 · Post-research architecture expansion (human-directed)
Not in v0 AI plan — added after competitive review (Google Flights / Kayak / airline UX):

| Capability | As-built addition |
|------------|-------------------|
| Flexible date calendar | `/api/flights/calendar` + `PriceCalendar` |
| Fare alerts / book-now vs wait | `fare_alerts` + pricing signals |
| Interactive seat map + bags/Wi‑Fi | `/api/flights/[id]/seats` + checkout ancillaries |
| Transparent all-in pricing | `lib/pricing.ts` |
| Emissions vs route average | API enrichment badges |
| Guest checkout steps | Details → Seat & extras → Review |
| Trip planner | Round-trip / multi-city itinerary |
| Rebooking hints | Alternate same-route flights |
| 24h full refund cancel | `/api/bookings/[id]/cancel` + seat restore |
| Contact attendant | `/api/bookings/[id]/contact` |

### B4 · Look & feel correction
Dark “feature dashboard” rejected. Replaced with **light sky-glass** composition: brand-first header, interactive search pills, navy+fare two-column cards, progressive disclosure for advanced tools, contrast fixes for accessibility.

---

## Part C — As-built architecture

```
astrasky/
├── astrasky.db              # Persistent SQLite (12 seeded flights)
├── seed.js
├── prompt_log.txt
├── implementation_plan.md
├── lib/db.ts | types.ts | pricing.ts
├── app/page.tsx | layout.tsx | globals.css
├── app/api/flights|bookings|fare-alerts/...
└── components/              # Search, cards, modals, calendar, seat map, …
```

### Custom feature (rubric focus)
**Integrated Carbon Footprint Calculator + Green Offset**  
- Distance-based CO₂ per passenger on every flight card  
- Comparison vs route average  
- Optional $12 offset at guest checkout  
- Offset reflected on boarding pass / My Reservations  

### Core booking flow (demo)
Browse (12 SQLite flights) → filter/flex date → Continue → guest details → seat map + extras → all-in pay → boarding pass → My trips (cancel 24h / contact attendant).

---

## Part D — Verification checklist
- [x] `node seed.js` → 12 flights in `astrasky.db`  
- [x] Next.js serves `/` (200) and API reads SQLite  
- [x] Booking decrements `available_seats`  
- [x] Carbon badge + $12 offset path works  
- [x] Light glass UX: pills trigger filters; contrast readable  
- [ ] Deploy live URL  
- [ ] Record ≤2:30 YouTube demo  
- [ ] Push GitHub repo  

---

## Plan version history
| Ver | Change |
|-----|--------|
| v0 | Initial AI plan (dark glass + CO₂) |
| v1 | Human review: persistence, sticky UX, validation |
| v2 | Debug: seed FK, 404, flex-date behavior |
| v3 | Competitive features + refund/attendant |
| v4 | Light glass UX + contrast/pill interactions |
| v5 | Final exam packaging (links + demo readiness) |
