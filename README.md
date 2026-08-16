# 🔥 Streakly

A personal task & streak tracking web app. Create tasks with a fixed duration (7, 14, 21, 30 days, or custom), mark each day complete, and watch your streaks grow. Fully responsive, mobile-first, and installable as a PWA — works on your phone and PC, with all data synced through Supabase.

## Features

- **Authentication** — email/password signup & login via Supabase Auth, persistent sessions, protected routes
- **Dashboard** — overall streak, active tasks, today's pending/completed counts, completion stats, one-tap "Mark Complete"
- **Tasks** — create with duration presets or custom days; edit; delete with confirmation (warns that completion history is permanently removed)
- **Daily completion** — each day of a task period has a status: completed ✓ / missed ✗ / pending ○ / future
- **Streak system** — current streak (consecutive completed days ending today or yesterday), longest streak, completed/scheduled days, completion % — with a well-defined rule set (a future day never breaks a streak)
- **Task details** — full stats plus a calendar view of the entire completion history
- **PWA** — installable on mobile & desktop, standalone display, offline app shell
- **Security** — Supabase Row Level Security: every user can only access their own tasks and completions

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19 + TypeScript |
| Build tool | Vite |
| Styling | Tailwind CSS v4 |
| Routing | React Router |
| Backend / DB / Auth | Supabase (PostgreSQL + PostgREST + Auth) |
| PWA | vite-plugin-pwa (Workbox) |
| Testing | Vitest |
| Deployment | Vercel |

## Project Structure

```
├── supabase/schema.sql     # Full DB schema + RLS policies (run in SQL editor)
├── public/                 # Static assets + PWA icons
└── src/
    ├── lib/                # Pure logic: dates, streak engine, Supabase data access
    ├── hooks/              # useAuth, useTasks, useTask
    ├── components/         # auth, layout, tasks, ui
    └── pages/              # One file per route
```

## Getting Started

### Prerequisites

- Node.js 20+ and npm
- A free [Supabase](https://supabase.com) project

### 1. Install dependencies

```bash
npm install
```

### 2. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com) (pick a region near you).
2. Open **SQL Editor → New query**, paste the contents of `supabase/schema.sql`, and run it. This creates the `profiles`, `tasks`, and `task_completions` tables with indexes, triggers, and Row Level Security policies.
   - If you created your database from an older version of the schema, also run:
     ```sql
     alter table public.tasks alter column user_id set default auth.uid();
     ```
3. Optional but recommended for personal use: **Authentication → Sign In / Providers → Email → turn off "Confirm email"** so signups are instant.

### 3. Configure environment variables

Copy `.env.example` to `.env` and fill in values from your Supabase project (**Project Settings → API**):

```bash
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

> The anon key is safe for frontend code. Never commit `.env` or use the `service_role` key in the frontend.

### 4. Run the app

```bash
npm run dev        # start the dev server
npm run build      # typecheck + production build
npm run preview    # preview the production build
npm run test       # run unit tests (streak engine, date math)
npm run lint       # lint (oxlint)
npm run icons      # regenerate PWA icons from public/logo.svg
```

Open http://localhost:5173, sign up, and create your first task.

## How It Works

### Streak rules

- A day is completed when a `task_completions` row exists for it (uncompleted days are simply absent rows).
- **Current streak**: consecutive completed days ending today, or ending yesterday if today is still pending. If neither is completed, the streak is 0.
- **Longest streak**: longest run of consecutive completed days from the start date up to today.
- A future day never breaks the streak.
- After a task's period ends, the streak is counted up to the end date.
- Completion % = completed days ÷ scheduled days elapsed (start → today, capped at the end date).

All of this lives in `src/lib/streak.ts` as pure functions with unit tests in `src/lib/streak.test.ts`.

### Security

Row Level Security is enabled on every table. Policies only return rows where `user_id` (or, for completions, the owning task's `user_id`) matches the signed-in user — so guessing or forging another user's IDs yields no data. Only the anon key ships to the browser.

## Deployment (Vercel)

1. Push the repo to GitHub.
2. In [Vercel](https://vercel.com): **Add New → Project**, import the repo.
3. Framework preset: **Vite** (auto-detected). Build command `npm run build`, output `dist`.
4. Add the environment variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (same values as your local `.env`).
5. Add a `vercel.json` with an SPA rewrite so client-side routes work on refresh:
   ```json
   { "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
   ```
6. Deploy. HTTPS, the PWA manifest, and the service worker are served automatically.

## Roadmap (not yet built)

Reminders/notifications, recurring habits, themes, achievements, and richer statistics are intentionally out of scope for the MVP.

## License

Private/personal use project.
