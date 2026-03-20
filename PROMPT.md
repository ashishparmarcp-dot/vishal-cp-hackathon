# CallIQ (Call Intelligence Platform) — master prompt

Use this file as a **single copy-paste context** for hackathon demos, onboarding, or AI-assisted development. The living app lives in this folder (`call-intelligence-platform/`). Full setup and scripts: **README.md**.

---

## 1. Product prompt (what we built)

**Name:** CallIQ — Call Intelligence Platform  
**Audience:** Kitchen cabinet sales teams (CP Prompt-X hackathon).

**Goal:** Let managers upload sales call transcripts, run AI analysis against a fixed **15-question playbook (Q1–Q15)**, and see **dashboards**, **per-rep** views, **question-level analytics**, **coaching**, and **exports**—without replacing their CRM.

**Core user stories**

1. Upload **.txt** or **.pdf** transcripts (optional: **audio** → speech-to-text via OpenAI).
2. Run **Analyze** (OpenAI **gpt-4o-mini**) to score coverage of Q1–Q15, sentiment, summary, coaching tips, and missed questions.
3. Browse **calls**, open **transcript** and **full analysis**, export **PDF**.
4. View **Dashboard**: KPIs, 30-day score trend (with brush), category mix (donut + bars), daily volume, most-missed questions (click for detail), rep chart (click → rep profile).
5. **Offline demo:** Seed **7 pre-analyzed** calls (no API key) via Settings, dashboard button, `npm run seed:dashboard`, or dev auto-seed (see README).
6. **Reps:** Leaderboard and per-rep heatmaps + coaching plan.
7. **Settings:** API health, sample data, CSV export, environment-driven options.

**Non-goals (v1):** Real-time telephony, CRM write-back, multi-tenant auth beyond basics.

**Quality bar:** TypeScript strict, accessible UI, empty states that don’t fake data (e.g. no “hot topic” until there are analyzed calls).

---

## 2. Technical prompt (stack & boundaries)

**Stack**

- **Next.js 14** App Router, **React 18**, **TypeScript**
- **Tailwind CSS**, **shadcn/ui**, **lucide-react**
- **Prisma** + **SQLite** (`DATABASE_URL`, typically `file:./dev.db`)
- **OpenAI** SDK; model **gpt-4o-mini** for analysis/coaching/live scoring; optional Whisper for transcription
- **Recharts** (interactive dashboard charts), **@react-pdf/renderer**, **pdf-parse** v2

**Important paths**

| Area | Location |
|------|----------|
| DB / Prisma | `prisma/schema.prisma`, `lib/db.ts` |
| OpenAI helpers | `lib/openai.ts`, `lib/openai-client.ts` (key trim, multi-key retry) |
| Playbook | `lib/types.ts`, `lib/questions.ts` |
| Dashboard aggregation | `lib/dashboard-data.ts` |
| Offline demo seed | `lib/seed-dashboard-samples.ts`, `POST /api/demo/seed-dashboard` |
| Dashboard UI | `app/dashboard/*` |
| APIs | `app/api/**` |

**Environment (see `.env.example`)**

- `OPENAI_API_KEY` or comma-separated `OPENAI_API_KEYS`
- Optional: `OPENAI_PROJECT_ID`, `OPENAI_ORG_ID`, transcription model/lang
- `DATABASE_URL`
- Dev: `DISABLE_AUTO_DASHBOARD_SEED=true` to turn off first-visit dashboard seeding

**Commands (verify in README)**

- `npm run dev` / `build` / `check` (lint + tsc + test)
- `npx prisma db push`, `npm run db:seed`, `npm run seed:dashboard`

---

## 3. Prompt for AI coding assistants

When changing this repo:

1. **Scope:** Only touch files needed for the task; match existing patterns (imports, `cn()`, shadcn components).
2. **Data:** Prefer extending `getDashboardData()` / APIs over duplicating Prisma queries in pages.
3. **Charts:** Dashboard charts are client components (`"use client"`); keep Recharts v3 patterns (`Bar` `onClick` with `payload`, not legacy `activePayload` on the chart).
4. **Secrets:** Never commit `.env.local` or paste live API keys into docs.
5. **Verify:** Run `npm run check` after non-trivial edits.

---

## 4. One-line elevator prompt

> **CallIQ** is a Next.js app that scores kitchen-cabinet sales calls against a 15-question playbook using GPT-4o-mini, stores results in SQLite, and surfaces dashboards, rep analytics, coaching, and PDF export—with optional offline demo data for demos without an API key.

---

*Generated for the Call Intelligence Platform codebase. Update this file when major features or stack choices change.*
