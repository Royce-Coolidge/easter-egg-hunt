# Architecture

**Analysis Date:** 2026-04-05

## Pattern Overview

**Overall:** Component-driven SPA (Single Page Application) with client-side state management and progressive web app capabilities.

**Key Characteristics:**
- React-based UI with route-like views controlled by application state
- Zustand store for centralized game progress management with localStorage persistence
- Client-first data sync with Supabase backend (optional, offline-capable)
- PWA enabled with service worker caching and offline support
- Modular component structure organized by feature

## Layers

**Presentation Layer:**
- Purpose: Render UI and handle user interactions
- Location: `src/components/`
- Contains: React components for each game screen/feature (PasswordCard, QuestionCard, RiddleCard, etc.)
- Depends on: Game store, sound library, utility functions
- Used by: App root component

**State Management Layer:**
- Purpose: Manage game progress, team selection, and completion tracking
- Location: `src/store/gameStore.js`
- Contains: Zustand store with game state and reducer-like actions
- Depends on: Sync module for backend communication
- Used by: All components through `useGameStore()` hook

**Backend Integration Layer:**
- Purpose: Handle communication with Supabase and implement offline-first sync
- Location: `src/lib/sync.js`, `src/lib/supabase.js`
- Contains: Progress synchronization, queue-based offline persistence
- Depends on: Supabase client, browser APIs (localStorage, online detection)
- Used by: Game store actions

**Data & Assets Layer:**
- Purpose: Static game configuration and resource management
- Location: `src/data/hunt.json`, `src/lib/photos.js`, `src/lib/sounds.js`
- Contains: Team definitions, stop configurations, photo storage management, audio synthesis
- Depends on: IndexedDB, Web Audio API, Supabase storage
- Used by: Components and store

## Data Flow

**Team Selection → Game Start:**

1. User taps team card on HomeScreen
2. HomeScreen triggers `onTeamSelect(teamId)`
3. App.jsx calls `selectTeam(teamId)` action in gameStore
4. Store initializes game state: `currentStop: 1`, empty `stopStates`
5. Store calls `syncProgress()` to record game start in backend (queued if offline)
6. App renders StopFlow component with selected team

**Stop Progression:**

1. StopFlow component fetches current stop from huntData based on `currentStop`
2. Component checks `stopState` to determine which card to display:
   - If `passwordUnlocked === false` → PasswordCard
   - If `questionAnswered === false` → QuestionCard
   - If both true → RiddleCard
3. User interaction (password submit, question answer, etc.) triggers store action
4. Store updates `stopStates[stopNumber]` and re-renders
5. When stop is complete, `completeStop()` increments `currentStop`
6. Store syncs progress to backend (async, offline-aware)

**Photo Capture & Upload:**

1. PhotoCapture component captures image from camera
2. Image blob saved to IndexedDB with metadata (teamId, stopNumber)
3. Component returns storage key to update store via `setPhotoKey()`
4. Upload happens immediately if online, else queued
5. Background sync fetches pending photos on network restoration

**Offline Sync Pattern:**

1. Actions in store trigger `syncProgress()` or `uploadPhoto()`
2. If offline or Supabase unconfigured, data queued to localStorage
3. Global `online` event listener triggers `flushQueue()` or `uploadPendingPhotos()`
4. Queued items sent to backend (team_progress table, photos storage)

**State Management:**

- Game state persisted to localStorage via Zustand middleware (key: `easter-hunt-game`)
- Each stop has independent state: password unlock, question answer, riddle hint, photo, completion
- Team selection is ephemeral during session but affects what data persists
- Completion timestamp marks hunt as finished and prevents further progression

## Key Abstractions

**Stop State Object:**
- Purpose: Encapsulate progress within a single stop
- Examples: Fields in `stopStates[stopNumber]`
- Pattern: Immutable objects updated via store actions
- Fields: `passwordUnlocked`, `questionAnswered`, `riddleRevealedAt`, `hintUsed`, `completed`, `photoStorageKey`

**Sync Queue:**
- Purpose: Buffer backend updates when offline
- Examples: `sync.js` localStorage queue and `photos.js` IndexedDB pending upload
- Pattern: FIFO queue with deduplication (replace existing team entry)
- Triggers: Network restoration, explicit calls in store actions

**Sound System:**
- Purpose: Generate audio feedback without external assets
- Examples: Correct/wrong password, answer, completion sequences
- Pattern: Web Audio API tone synthesis with frequency/duration arrays
- Graceful fallback: Silent if audio unavailable

**Hunt Data Structure:**
- Purpose: Define game configuration (teams, stops, questions)
- Examples: `src/data/hunt.json`
- Pattern: Static JSON imported into store as `huntData`
- Structure: Teams array with stops array, each stop contains password, question, riddle, hint, prompt

## Entry Points

**Main Entry:**
- Location: `src/main.jsx`
- Triggers: Page load
- Responsibilities: Mounts React app to DOM root, enables StrictMode

**App Root:**
- Location: `src/App.jsx`
- Triggers: React render
- Responsibilities: Route logic (admin vs game), conditional rendering based on team selection and view state

**HomeScreen:**
- Location: `src/components/HomeScreen.jsx`
- Triggers: No team selected
- Responsibilities: Team selection, PIN verification flow initiation

**StopFlow:**
- Location: `src/components/StopFlow.jsx`
- Triggers: Team selected and hunt not complete
- Responsibilities: Determine which card to render based on stop state, completion check

**Admin Route:**
- Location: `/admin` path + `AdminPanel.jsx`
- Triggers: Direct navigation to `/admin`
- Responsibilities: Password-protected dashboard, real-time team progress fetching, team reset, photo gallery

## Error Handling

**Strategy:** Graceful degradation with silent fallbacks

**Patterns:**

- **Supabase unavailable:** App functions fully offline, sync queues for later
- **IndexedDB unavailable:** Photos saved to memory (blob references), lost on refresh
- **Audio unavailable:** Silent feedback (confetti still works), no UI error
- **Network errors:** Automatic retry on network restoration via event listeners
- **Validation errors:** User-facing feedback (shaking animation, error text) with form reset

## Cross-Cutting Concerns

**Logging:** Minimal; `console.error()` in try-catch blocks for admin and sync failures, caught errors logged before queue fallback

**Validation:** 
- Password: case-insensitive exact match against `stop.password`
- Answer: case/whitespace-insensitive match against `stop.acceptedAnswers` array
- Admin auth: simple string comparison of env var `VITE_ADMIN_PASSWORD`

**Authentication:**
- Game: Team PIN verification via string match (no secure auth, client-only)
- Admin: Environment variable password check
- Backend: Supabase anonymous key (no row-level security shown)

**State Initialization:** Zustand middleware persists store to localStorage, auto-restores on page reload

---

*Architecture analysis: 2026-04-05*
