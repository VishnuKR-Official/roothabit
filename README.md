# RootHabit

<p align="center">
  <img src="public/favicon.svg" alt="RootHabit Logo" width="88" height="88" />
</p>

<p align="center">
  <strong>Connect your goals to daily habits — and stay consistent naturally without forcing.</strong>
</p>

<p align="center">
  <a href="https://roothabit.vercel.app"><strong>Live App »</strong></a>
  ·
  <a href="#quick-start">Quick Start</a>
  ·
  <a href="#usage-guide">Usage Guide</a>
  ·
  <a href="#project-structure">Project Structure</a>
</p>

---

## Live Deployment

- **Production URL:** [https://roothabit.vercel.app](https://roothabit.vercel.app)
- **Installable PWA:** Works on Android, iOS, and Desktop browsers with custom home-screen icons and a network-first service worker.

---

## Core Philosophy: The 5-Chrono Framework

RootHabit turns long-term goals into calm, repeatable daily actions using a 5-level operating system:

```text
Year (3–5 Hard Goal Cards)
  └── Quarter (Pre-Mortem Risks & If–Then Backup Rules)
        └── Month (1 Keystone Habit: Trigger → Minimum → Reward)
              └── Week (Never Miss Twice · 0/35 Scorecard · 15-Min Sunday Review)
                    └── Day (80% Consistency Target · Worst-Day Micro-Version Mode)
```

---

## Features

| Pillar | What You Get |
| :--- | :--- |
| **Today Command Center** | 80% consistency progress ring, **Worst-Day Mode** toggle, **Never Miss Twice** alerts, active month keystone habit, hydration/Vitamin D quick checks, and Daily Win + Adjustment journal. |
| **Live Trigger & Reward Engine** | Real-time `HH:MM:SS` countdowns to 15 daily checkpoints (`5:00 AM–10:00 PM`), **Trigger**, **Warning**, and **Reward** suggestions, Web Audio chime toggle, opt-in browser notifications, and an **All Triggers** modal. |
| **Daily Routine** | 27-item time-blocked checklist (add/delete custom habits), **20-20-20 eye rule** timer, 28-day consistency heatmap, and micro-versions on Worst-Day Mode. |
| **Kerala Food & Diet** | Budget-friendly 4-meal Kerala rotation (breakfast, light lunch, pre-gym tea, light dinner), `On-Plan / Swapped / Pending` tracking, custom meal options, hydration/Vitamin D, and bulk grocery/greens checklist. |
| **Hair Care & Nadan Remedies** | 11-item cadence-aware tracker (`Daily`, `2–3×/Week`, `Weekly`, `Nadan Remedies`), weekly counters, 45-min pre-bath oil timer, dandruff safety banner, and custom item support. |
| **Dev `<Year>` Evolution** | Customizable **Target Year** stepper (`2020–2100`), 5.5h execution block countdown timers, 15-min guided **Speaking Drill Timer**, Proof Tracker, editable Reading/Watch-List Vault, 6-Stage Learning Engine, and 9 Rules. |
| **5-Chrono Hub** | Interactive **Year / Quarter / Month / Week / Day** tabs with editable Goal Cards, Pre-Mortem If–Then rules, 12 Monthly Keystone Habits (`Keep / Adjust / Replace`), `0/35` scorecard, and 15-Min Sunday Review modal. |
| **Analytics** | 14/30-day consistency trend chart with 80% target line, current & best streaks, deep work hours, meal on-plan rate, pillar breakdown, and weekly `0/35` scorecard history. |
| **Auth, Sessions & Error Handling** | Salted **Web Crypto SHA-256** authentication, cookie-backed session tokens (`SameSite=Lax`, 7-day / 4-hour expiry), per-user isolated storage & TTL cache, global `ErrorBoundary`, audit/error log, and toast feedback. |
| **Admin Console & Support Inbox** | Role-based user management (search, create, role toggle, **Block / Unblock** with reason & user-facing modals, delete), **Customer Contact / Support Inbox** with replies & **Enable / Disable Support** lock, and session/cache/error inspector. |
| **Full PWA Support** | Custom SVG favicon, PNG app icons (`192×192`, `512×512`, `180×180` Apple touch icon), `manifest.json`, service worker (`sw.js`), and in-app **Install App** prompt (with iOS Safari guide). |

---

## Tech Stack

- **Frontend:** React 19, TypeScript 5, Vite 6, Tailwind CSS v4, Lucide React
- **State & Storage:** Local-first React Context + per-user isolated `localStorage` + TTL memory cache + JSON Export/Import backup
- **Auth & Security:** Web Crypto API (`SHA-256` + per-user random salt) and `document.cookie` session tokens *(clean adapter ready to swap for Supabase Auth / Node+PostgreSQL)*
- **Testing:** Vitest + jsdom
- **Hosting & CI:** Vercel (`vercel.json`) + GitHub Actions (`.github/workflows/ci.yml`)

---

## Quick Start

### Prerequisites
- Node.js **20+** (recommended LTS)
- npm **10+**

### Installation & Local Development

```bash
git clone https://github.com/VishnuKR-Official/roothabit.git
cd roothabit
npm install
npm run dev
```

Open the printed local URL (default: `http://localhost:5173`).

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite development server with hot reload |
| `npm run build` | Type-check (`tsc -b`) and build production bundle to `dist/` |
| `npm run preview` | Preview the built production app locally |
| `npm test` | Run Vitest unit tests (`auth` + `metrics`) |

---

## Usage Guide

1. **Create an account or Sign In:** Each user gets an isolated routine, diet, hair care, productivity, and analytics workspace.
2. **Customize your Target Year:** Use the `< 2027 >` stepper under the **RootHabit** sidebar heading to update the active evolution year across the entire app.
3. **Aim for 80%, not perfection:** Check off items normally, or toggle **Worst-Day Mode** on chaotic days to switch to pre-defined micro-versions without breaking your streak.
4. **Stay on track with Live Triggers:** Check the top countdown banner (or click **All Triggers**) for upcoming reminders, warnings, and reward suggestions. Toggle the chime or browser notifications as needed.
5. **Review every Sunday:** Open the **15-Minute Sunday Review** modal to log your weekly `0/35` scorecard and feed the **Analytics** tab.
6. **Back up your data:** Use **Export / Import** in the sidebar to save or restore a full JSON backup anytime.
7. **Install on Phone or Desktop:** Click the **Install App** button (or use browser menu → *Install / Add to Home Screen*).
8. **Admin Console & Support:** Admin accounts can manage users, **Block/Unblock** accounts with reasons (triggering user-facing modals), reply to customer messages in **Inbox**, and lock/unlock **Contact / Support**.

---

## Project Structure

```text
roothabit/
├── .github/workflows/ci.yml      # Automated build & test workflow
├── public/
│   ├── favicon.svg               # Scalable brand favicon
│   ├── manifest.json             # PWA web app manifest
│   ├── sw.js                     # Network-first service worker
│   └── icons/                    # 180px, 192px & 512px PNG app icons
├── src/
│   ├── __tests__/                # Unit tests (auth, session, metrics)
│   ├── components/
│   │   ├── chrono/               # If-Then Drawer & Sunday Review Modal
│   │   ├── modals/               # AccountStatusModal & SupportModal
│   │   ├── reminders/            # Live ReminderBanner & All Triggers timeline
│   │   ├── timers/               # Block countdown & 15-min Speaking Drill
│   │   ├── visuals/              # Bespoke SVG banners & RootHabitLogo
│   │   ├── ErrorBoundary.tsx     # Global runtime error recovery
│   │   ├── InstallAppButton.tsx  # Native PWA install + iOS guide
│   │   ├── Layout.tsx            # Sidebar, top bar & mobile bottom nav
│   │   └── ToastContainer.tsx    # Notification toasts
│   ├── data/seedData.ts          # Default routines, meals, hair care & 5-Chrono seeds
│   ├── pages/                    # Today, Routine, Diet, Hair, Productivity, ChronoHub, Analytics, Admin, Auth
│   ├── store/                    # authService, supportService, storage adapter, DashboardContext
│   ├── types/                    # TypeScript interfaces
│   ├── utils/                    # Consistency metrics, reminders, cookie/cache/error helpers
│   ├── App.tsx
│   ├── index.css                 # Tailwind v4 + custom animations & glassmorphism
│   └── main.tsx                  # React root + production SW registration
├── .env.example
├── .gitignore
├── index.html
├── LICENSE
├── package.json
├── tsconfig.json
├── vercel.json                   # SPA rewrites & PWA headers
└── vite.config.ts
```

---

## Deployment (Vercel)

```bash
npx vercel login
npx vercel link --project roothabit --yes
npx vercel --prod --yes
```

---

## Security & Architecture Notes

- **Local-first v1:** Authentication, sessions, cookies, cache, and support messages run locally in the browser using clean service modules (`src/store/authService.ts`, `src/store/storage.ts`, `src/store/supportService.ts`).
- **No plaintext secrets:** Default admin password is stored only as a **salted SHA-256 hash**, and `.env.local` / `.vercel/` are gitignored.
- **Production multi-device roadmap:** Swap the storage and auth adapters to **Supabase Auth + PostgreSQL** (or Node/Express + MongoDB/PostgreSQL) for real cross-device sync and server-enforced RBAC.

---

## License

MIT © 2026 [Vishnu K.R](https://github.com/VishnuKR-Official)
