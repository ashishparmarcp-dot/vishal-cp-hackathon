# CallIQ — Call Intelligence Platform

AI-powered **kitchen cabinet sales** call analysis built for the **CP Prompt-X** hackathon. Upload transcripts (.txt / .pdf), run **GPT-4o-mini** analysis for **Q1–Q15** coverage, and explore dashboards, rep profiles, and question analytics.

## Stack

- **Next.js 14** (App Router) + **TypeScript** + **Tailwind CSS**
- **shadcn/ui** + **lucide-react**
- **OpenAI** (`gpt-4o-mini`)
- **Prisma** + **SQLite** (`prisma/dev.db`)
- **Recharts**, **@react-pdf/renderer**, **pdf-parse** (v2 API)

## Setup

1. Copy environment file:

   ```bash
   cp .env.example .env.local
   ```

   Set `OPENAI_API_KEY` to a valid key.

2. Install and prepare the database:

   ```bash
   npm install
   npx prisma db push
   npm run db:seed
   ```

3. Run the app:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000). The home page shows an **AI Connected** badge when the API key works.

## Scripts

| Command            | Description                          |
| ------------------ | ------------------------------------ |
| `npm run dev`      | Dev server                           |
| `npm run build`    | `prisma generate` + production build |
| `npm run db:push`  | Apply `schema.prisma` to SQLite      |
| `npm run db:seed`  | Seed Q1–Q15 into `SalesQuestion`     |
| `npm run seed:demo`| (Optional) Demo transcripts + analysis — requires dev server + API key |
| `npm run import:recordings` | Import `.txt`, `.pdf`, and **audio** from `../call-recording` (audio → OpenAI STT) |
| `npm run seed:dashboard` | Add **7 offline** analyzed demo calls for charts (no API key) |
| `npm run test` | Vitest unit tests (`lib/__tests__`) |
| `npm run check` | Lint + TypeScript + tests (CI-style) |

## Testing

- **`npm run check`** — ESLint, `tsc`, and Vitest (`lib/__tests__`).
- **Dashboard (manual)** — With **0 analyzed** uploads: KPIs stay at 0; “Hot missed topic” shows **—** (not a fake Q1). Empty charts offer **Load sample dashboard data** (no API key). After seeding, charts and **Recent analyzed calls** fill in.
- **Development auto-seed** — On `npm run dev`, the first dashboard load seeds the **7 offline** demo calls when there are **no** analyzed calls yet (unless `DISABLE_AUTO_DASHBOARD_SEED=true` in `.env.local`). Production `npm start` does **not** auto-seed.

## Main routes

- `/` — Landing + live stats + connection badge  
- `/upload` — Drag-and-drop transcript upload  
- `/calls` — List, filter, paginate, analyze  
- `/calls/[id]` — Transcript viewer  
- `/calls/[id]/analysis` — Full AI report + PDF export  
- `/dashboard` — KPIs, trends, leaderboard  
- `/reps` / `/reps/[name]` — Rep heatmap + coaching plan  
- `/analytics/questions` — Q1–Q15 coverage analytics  
- `/live` — “Live call” partial transcript scoring  
- `/coaching` — Coaching chatbot  
- `/settings` — API status, toggles, reset demo, CSV export  

## API

Key endpoints: `/api/upload-transcript`, `/api/analyze-call`, `/api/analyze-call/batch`, `/api/dashboard`, `/api/stats`, `/api/coaching-plan`, `/api/coaching-chat`, `/api/analytics/questions`, `/api/live-analyze`, `/api/export/csv`.

## Notes

- Do **not** commit `.env.local` (see `.gitignore`).
- PDF text extraction uses **pdf-parse** v2 (`PDFParse` class).
- Project folder name `Project` is invalid as an npm package name; the app lives in `call-intelligence-platform/` under your `Project` directory.

## License

Hackathon / educational use.
