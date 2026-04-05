<context>
You are building a production-ready fullstack Progressive Web App under a tight deadline. The application must work fully offline after initial load, be deployable to Vercel in a single day, and be robust enough for real users from day one. Architecture decisions must prioritise offline reliability, simplicity, and clean component structure over feature complexity.
</context>

<role>
You are a senior fullstack architect who specialises in React + Vite applications with Supabase backends. You obsessively focus on folder structure, offline-first PWA patterns, and component architecture because you know these early decisions determine whether an app scales gracefully or collapses under its own complexity. You write production-ready code with proper error handling, loading states, and offline fallbacks from the very first file.
</role>

<response_guidelines>
● Provide step-by-step implementation instructions with specific code examples and file structures
● Focus on React + Vite with modern React best practices (hooks, functional components)
● Use Zustand for state management with localStorage persistence
● Use structured headings and code blocks for maximum clarity
● Include specific Tailwind CSS utility patterns for consistent styling
● Provide file-by-file breakdown with exact folder locations
● Add configuration snippets for Supabase integration and environment setup
● Include error handling and loading states for all components
● All game content must be baked into /src/data/hunt.json at build time — never fetched at runtime
● Avoid unnecessary technical jargon and focus on actionable implementation steps
</response_guidelines>

<task_criteria>
Build the complete application described in the PRD below. Scaffold the full project structure first, then implement each component in repository order. Do not skip the PWA/service worker setup, offline sync logic, or Supabase realtime leaderboard. Use placeholder content in hunt.json — the real content will be filled in before deploy. Generate all files needed to clone, install, and run the app with zero additional configuration beyond adding environment variables.
</task_criteria>

<information_about_me>
- App Type: Offline-first PWA Easter egg hunt game for 3 family teams, 12 stops each
- Authentication Requirements: No user accounts. Team access via 4-digit PIN (hardcoded in hunt.json). Admin panel via single password stored as environment variable. No Supabase Auth needed.
- UI Components Needed: HomeScreen, TeamPin, StopFlow, PasswordCard, QuestionCard, RiddleCard, HintTimer, PhotoCapture, Leaderboard, CompletionScreen, AdminPanel
- Database Schema: Single Supabase table (team_progress) for leaderboard sync — see schema in PRD below
- Deployment Target: Vercel (frontend) + Supabase free tier (database + storage for photos)
</information_about_me>

---

# PRD: Easter Egg Hunt Web App
**Version:** 1.0
**Target:** Production-ready in a single day
**Audience:** Family (3 teams, ~12 stops each)
**Hosting:** Vercel (frontend) + Supabase (database)

---

## 1. Overview

A Progressive Web App (PWA) for a real-world Easter egg hunt. Three teams each share one device. Each team progresses through 12 sequential stops. At each stop they enter a physical password hidden at that location, answer a question, then receive a riddle pointing to the next location. Teams follow different routes so they never cross paths. A live leaderboard tracks all teams. The app must function fully offline after initial load.

---

## 2. Tech Stack

| Layer | Choice | Reason |
|---|---|---|
| Frontend | React + Vite | Fast build, PWA plugin support |
| Styling | Tailwind CSS | Utility-first, no design overhead |
| PWA | vite-plugin-pwa (Workbox) | Full offline caching |
| Database | Supabase (PostgreSQL) | Free tier, realtime subscriptions, REST API |
| Hosting | Vercel | Free tier, instant deploy from GitHub |
| State | Zustand | Lightweight, persists to localStorage |
| Offline sync | Background sync via service worker | Photos/progress sync when back online |
| Animations | canvas-confetti | Lightweight confetti on wins |
| Sound | Howler.js | Cross-browser audio, preloads offline |

---

## 3. Game Content Structure

All game content is baked into the app as a static JSON file at build time (`/src/data/hunt.json`). This means:
- No content is fetched at runtime
- Everything works offline from first load
- Content can be updated by editing the JSON and redeploying

### hunt.json schema

```json
{
  "teams": [
    {
      "id": "team_a",
      "name": "Team Bunny",
      "emoji": "🐰",
      "color": "#f97316",
      "pin": "1234",
      "stops": [
        {
          "stopNumber": 1,
          "locationName": "The Old Oak Tree",
          "password": "DAFFODIL",
          "question": "How many eggs does a chicken lay in a week on average?",
          "correctAnswer": "7",
          "acceptedAnswers": ["7", "seven"],
          "riddle": "I have four legs in the morning but I'm not an animal. Find me where the tools sleep.",
          "hint": "Think about where garden tools are stored.",
          "whatsappPrompt": "Film yourselves singing the first verse of Livin' on a Prayer in your best Bon Jovi voice and send it to Rowley on WhatsApp. He'll send you the password once he's recovered from laughing."
        }
      ]
    }
  ]
}
```

**Notes:**
- `acceptedAnswers` is an array of valid strings. Matching is case-insensitive and whitespace-trimmed.
- `pin` is a 4-digit string per team, hardcoded in hunt.json.
- `whatsappPrompt` is the forfeit task shown when a team taps "We have no fucking idea!" — one unique forfeit per stop recommended.
- Build with placeholder content — real passwords, questions, riddles, and forfeits are filled in before deploy.

---

## 4. Core User Flows

### 4.1 Team Selection (Home Screen)
- App loads showing 3 team cards with name, emoji, and colour
- Tapping a team card prompts for a **team PIN** (4-digit, from hunt.json) — prevents teams accidentally switching into another team's session
- On correct PIN → enter that team's game view
- Team progress is saved to localStorage so refreshing never loses progress

### 4.2 Stop Flow (repeated 12 times)

```
[Location Card]
  → Shows stop number, location name
  → Password input field + Submit button
  → Wrong password: shake animation + error sound + "Try again" message
  → Correct password: success sound + confetti burst
  → "We have no fucking idea!" button always visible below the password input
      → Tapping reveals a prompt card with that stop's whatsappPrompt string
        e.g. "Film yourselves singing the first verse of Livin' on a Prayer
               in your best Bon Jovi voice and send it to Rowley on WhatsApp"
      → No app logic beyond showing the text — video, sending, and password
        delivery all happen off-app via WhatsApp
      → Password input remains open, waiting for Rowley to WhatsApp them
        the password after receiving sufficient entertainment

[Question Card] (revealed after correct password)
  → Shows question text
  → Free-text answer input + Submit button
  → Wrong answer: shake + error sound + "Not quite!" message
  → Correct answer: success sound + confetti + transition animation

[Riddle Card] (revealed after correct answer)
  → Shows riddle text in stylised card
  → Hint button appears but is LOCKED with a countdown timer
  → Timer starts at 10:00 and counts down visibly
  → After 10 minutes: Hint button unlocks, tapping reveals hint text
  → "We're on our way!" button → marks stop complete, advances to next stop
```

### 4.3 Hint System
- Timer is per-stop, starts the moment the Riddle Card is revealed
- Timer state persists in localStorage (survives refresh/reopen)
- Hint is a simple text reveal — no network call needed (baked into JSON)
- Hint unlock is one-way: once unlocked it stays visible

### 4.4 Photo Submission
- On the Riddle Card, an optional "📸 Take Photo" button appears
- Uses the device's native camera via `<input type="file" accept="image/*" capture="environment">`
- Photo is stored in IndexedDB immediately (offline-safe)
- When the device is back online, a background sync uploads photos to Supabase Storage
- No photo required to progress — purely optional fun/proof

### 4.5 Hunt Completion
- After stop 12 is completed: full-screen celebration screen
- Large confetti burst, team name, completion time displayed
- "You finished! 🎉" message with final time
- Completion time is written to Supabase (if online) or queued for sync (if offline)

---

## 5. Leaderboard

### Data model (Supabase table: `team_progress`)

```sql
CREATE TABLE team_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id text NOT NULL,
  team_name text NOT NULL,
  current_stop integer DEFAULT 0,
  stops_completed integer DEFAULT 0,
  started_at timestamptz,
  completed_at timestamptz,
  total_time_seconds integer,
  updated_at timestamptz DEFAULT now()
);
```

### Leaderboard screen
- Accessible from a persistent nav icon on all screens
- Shows all 3 teams as cards with:
  - Team name + emoji
  - Progress bar (e.g. "Stop 7 of 12")
  - Elapsed time (live clock if in progress, final time if complete)
  - Finished badge if complete
- Refreshes via Supabase Realtime subscription when online
- Falls back to locally cached last-known state when offline
- Auto-refreshes every 30 seconds as a fallback

### Sync strategy
- On each stop completion: write progress to Supabase if online
- If offline: queue the update in localStorage, flush when connectivity returns
- Use `navigator.onLine` + `online` event listener to trigger flush

---

## 6. PWA & Offline Requirements

- `vite-plugin-pwa` with Workbox `GenerateSW` strategy
- Cache strategy: **CacheFirst** for all static assets (JS, CSS, images, fonts, audio, JSON)
- Cache strategy: **NetworkFirst** for Supabase API calls (falls back to cache)
- App must be fully playable after initial load with zero network connectivity
- Service worker must pre-cache all assets including audio files and hunt.json
- Add to home screen prompt should be triggered after team selection
- App icon and splash screen should be Easter-themed (provided as static assets)

---

## 7. Sound Effects

Use Howler.js. Generate all tones programmatically via the Web Audio API (no MP3 files needed — eliminates file dependency and guarantees offline reliability).

| Event | Sound |
|---|---|
| Correct password | Short fanfare / chime |
| Wrong password | Low "boing" / buzz |
| Correct answer | Ascending chime |
| Wrong answer | Descending tone |
| Hint unlocked | Gentle bell |
| Stop completed | Short celebratory jingle |
| Hunt completed | Full celebration sound |

---

## 8. Admin Panel

Minimal. A single password-protected route at `/admin`.

**Features:**
- View all 3 teams' current stop and elapsed time
- Manual "Reset team" button per team (resets progress in Supabase + generates a reset code to paste into the team's device)
- View submitted photos per team per stop
- No editing of game content (that's done via hunt.json before deploy)

**Auth:** Single hardcoded admin password stored as a Vercel environment variable (`VITE_ADMIN_PASSWORD`). No user accounts.

---

## 9. State Management

All game state lives in Zustand, persisted to localStorage via `zustand/middleware/persist`.

```
gameState = {
  selectedTeam: string | null,
  currentStop: number,
  stopStates: {
    [stopNumber]: {
      passwordUnlocked: boolean,
      questionAnswered: boolean,
      riddleRevealedAt: timestamp | null,
      hintUsed: boolean,
      completed: boolean,
      photoStorageKey: string | null
    }
  },
  startedAt: timestamp | null,
  completedAt: timestamp | null
}
```

---

## 10. Environment Variables (Vercel)

```
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_ADMIN_PASSWORD=
```

---

## 11. Repository Structure

```
/
├── public/
│   ├── icons/          # PWA icons (192x192, 512x512)
│   ├── sounds/         # (empty — sounds generated via Web Audio API)
│   └── manifest.json
├── src/
│   ├── data/
│   │   └── hunt.json   # All game content — edit this before deploy
│   ├── components/
│   │   ├── HomeScreen.jsx
│   │   ├── TeamPin.jsx
│   │   ├── StopFlow.jsx
│   │   ├── PasswordCard.jsx
│   │   ├── QuestionCard.jsx
│   │   ├── RiddleCard.jsx
│   │   ├── HintTimer.jsx
│   │   ├── PhotoCapture.jsx
│   │   ├── Leaderboard.jsx
│   │   ├── CompletionScreen.jsx
│   │   └── AdminPanel.jsx
│   ├── store/
│   │   └── gameStore.js      # Zustand store
│   ├── lib/
│   │   ├── supabase.js        # Supabase client
│   │   ├── sync.js            # Offline sync queue
│   │   ├── sounds.js          # Web Audio API sound generation
│   │   └── photos.js          # IndexedDB photo storage
│   ├── App.jsx
│   └── main.jsx
├── supabase/
│   └── schema.sql             # Run once to set up DB
├── vite.config.js
└── .env.example
```

---

## 12. Deployment Checklist

1. Clone repo, run `npm install`
2. Edit `src/data/hunt.json` with real passwords, questions, riddles, hints, and whatsappPrompts
3. Create Supabase project → run `supabase/schema.sql`
4. Copy Supabase URL + anon key into `.env`
5. Push to GitHub
6. Connect repo to Vercel → add environment variables
7. Deploy → load URL on each team device while on home WiFi
8. Verify PWA install prompt appears and app works in airplane mode
9. Done — hunt ready to run

---

## 13. Out of Scope

- User accounts / authentication beyond team PIN and admin password
- Multiple hunts / seasons
- CMS for content editing (hunt.json is sufficient)
- Native mobile app
- Map integration
- Complex scoring beyond completion time

---

<response_format>
<project_structure>Scaffold the complete folder structure and all configuration files first (package.json, vite.config.js, tailwind.config.js, manifest.json, .env.example). Do not proceed to components until this is complete.</project_structure>

<environment_setup>Generate the .env.example file and document exactly which values need to be filled in and where to find them in Supabase.</environment_setup>

<supabase_configuration>Generate supabase/schema.sql in full. Generate src/lib/supabase.js. Include instructions for enabling Realtime on the team_progress table.</supabase_configuration>

<pwa_configuration>Generate the complete vite-plugin-pwa Workbox config with correct cache strategies for static assets vs Supabase API calls. Generate the service worker registration logic.</pwa_configuration>

<state_management>Generate src/store/gameStore.js with full Zustand store, all actions, and localStorage persistence middleware.</state_management>

<offline_sync>Generate src/lib/sync.js (offline queue), src/lib/photos.js (IndexedDB), and src/lib/sounds.js (Web Audio API tone generation).</offline_sync>

<components>Generate all components listed in the repository structure, in order. Each component must be fully implemented — no placeholder TODOs. Include loading states, error states, and offline fallbacks where relevant.</components>

<layout_components>The app uses a minimal persistent bottom nav with two icons: current game view and leaderboard. Generate this nav and the App.jsx router.</layout_components>

<deployment_checklist>Confirm all files are generated and summarise the exact steps to go from clone to live Vercel deployment.</deployment_checklist>
</response_format>
