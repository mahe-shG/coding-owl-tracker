
# Coding Owl (`coding-owl-tracker`)

**A Duolingo Owl-style GitHub + LeetCode habit tracker & accountability dashboard for two teammates.**

---

## The Problem

Most developers struggle to code consistently every day because GitHub and LeetCode track streaks separately, and standard reminder apps are easy to ignore—so skipping one day quickly turns into quitting for a week.

## Our Solution

**Coding Owl** combines daily **GitHub commits** and **LeetCode submissions** into one shared accountability system. If either teammate misses a day, an escalating AI Owl switches from friendly reminders to savage roasts and meme cards, logs the incident on the in-app **Wall of Shame**, and dispatches alerts to **Discord**.

---

## Current Features (Frontend Complete — Mock Mode Ready)

- **Command Center Dashboard (`src/components/CodingOwlApp.tsx`)**
  - Responsive dark sidebar navigation (`Dashboard`, `Leaderboard`, `Calendar`, `Wall of Shame`, `Settings`) with mobile drawer support.
  - Working **Refresh Activity** and **Simulate Missed Day** actions with `localStorage` persistence.
- **Dynamic Owl Mascot (`src/components/OwlMascot.tsx`)**
  - Custom SVG mascot with 5 escalating moods: `hyped`, `watching`, `disappointed`, `savage`, and `feral`.
- **Streak, XP & Activity Panels (`src/components/OverviewCards.tsx`, `src/components/ActivityPanels.tsx`)**
  - Shared team streak, total team XP, daily GitHub/LeetCode progress bars, recent commit pushes, and LeetCode Easy/Medium/Hard breakdowns.
- **16-Week Contribution Heatmap (`src/components/ContributionHeatmap.tsx`)**
  - 112-day activity grid filterable by Combined, Teammate A, or Teammate B with day-level hover inspection.
- **Two-Member Leaderboard (`src/components/LeaderboardView.tsx`)**
  - Head-to-head ranking across XP, active streaks, 7-day commits, and LeetCode solves.
- **Interactive Habit Calendar (`src/components/CalendarView.tsx`)**
  - Monthly view with color-coded day statuses (`completed`, `partial`, `missed`) and a day inspector panel.
- **Wall of Shame (`src/components/WallOfShameView.tsx`)**
  - Filterable AI roast history & meme card preview feed across 4 severity levels.
- **Workspace Settings (`src/components/SettingsView.tsx`)**
  - Editable teammate handles, daily commit/LeetCode goals, roast escalation mode, and a Member 2 backend integration checklist.

---

## Tech Stack

- **Framework:** Next.js 15 (`^15.3.0`, App Router)
- **UI & Styling:** React 19, Tailwind CSS v4, `lucide-react`
- **Language:** TypeScript (`^5.8.0`)
- **Planned Backend (Member 2):** Supabase (Database + Auth), GitHub API, LeetCode GraphQL, Gemini AI, Discord Webhooks, Scheduled Cron

---

## Project Structure

```text
coding-owl-tracker/
├── .env.example
├── prisma/                       # Reserved for DB schema / migrations
├── public/memes/                 # Reserved for generated meme assets
└── src/
    ├── app/
    │   ├── api/
    │   │   ├── check-activity/   # POST: live GitHub & LeetCode sync
    │   │   ├── cron/daily-check/ # GET: scheduled daily check + Discord trigger
    │   │   ├── meme/             # Meme generation endpoint
    │   │   ├── roast/            # POST: Gemini AI roast + Discord alert
    │   │   ├── users/            # GET: teammate profiles, streaks, XP
    │   │   └── wall-of-shame/    # GET: historical roast feed
    │   ├── globals.css
    │   ├── layout.tsx
    │   └── page.tsx
    ├── components/
    │   ├── ActivityPanels.tsx
    │   ├── CalendarView.tsx
    │   ├── CodingOwlApp.tsx
    │   ├── ContributionHeatmap.tsx
    │   ├── LeaderboardView.tsx
    │   ├── OverviewCards.tsx
    │   ├── OwlMascot.tsx
    │   ├── SettingsView.tsx
    │   ├── SidebarNav.tsx
    │   └── WallOfShameView.tsx
    ├── lib/
    │   ├── api-client.ts         # Frontend API client + mock fallback
    │   └── mock-data.ts          # Deterministic demo data
    └── types/
        └── coding-owl.ts         # Shared TypeScript contracts
```

---

## Getting Started

1. **Install dependencies**

```bash
npm install
```

2. **Configure environment variables**

```bash
cp .env.example .env.local
```

Keep `NEXT_PUBLIC_USE_MOCK_API=true` while developing or previewing the UI in mock mode.

3. **Run the development server**

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

4. **Verify production build**

```bash
npm run build
```

---

## Backend Integration Guide (Member 2)

The frontend is wired to `src/lib/api-client.ts` using shared types in `src/types/coding-owl.ts`. Once you implement the API routes under `src/app/api/*` and set `NEXT_PUBLIC_USE_MOCK_API=false` in `.env.local`, the UI automatically switches from mock data to live responses:

| Endpoint | Purpose |
| :--- | :--- |
| `GET /api/users` | Return `{ teammates, activityHistory, settings }` from Supabase |
| `POST /api/check-activity` | Fetch GitHub commits & LeetCode submissions, recalculate streaks/XP, return `CheckActivityResponse` |
| `POST /api/roast` | Generate escalating Gemini AI roast, post to Discord webhook, return `SimulateRoastResponse` |
| `GET /api/wall-of-shame` | Return `{ roasts }` ordered newest-first |
| `GET /api/cron/daily-check` | `CRON_SECRET`-protected scheduled daily verification & auto-roast |
