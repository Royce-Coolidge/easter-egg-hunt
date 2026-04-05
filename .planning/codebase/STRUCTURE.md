# Codebase Structure

**Analysis Date:** 2026-04-05

## Directory Layout

```
easter-egg-hunt-app/
├── src/                    # Application source code
│   ├── components/         # React UI components
│   ├── data/              # Static game configuration
│   ├── lib/               # Utility modules and integrations
│   ├── store/             # Zustand state management
│   ├── App.jsx            # Root application component
│   ├── main.jsx           # Entry point
│   └── index.css          # Global styles with Tailwind
├── public/                # Static assets served directly
│   └── icons/            # PWA and favicon icons
├── dist/                  # Production build output (generated)
├── supabase/              # Supabase configuration (schema, migrations)
├── .planning/             # GSD planning documents
├── package.json           # Dependencies and scripts
├── vite.config.js         # Vite build configuration with PWA plugin
├── eslint.config.js       # ESLint configuration
├── index.html             # HTML template
└── .env.example           # Example environment variables
```

## Directory Purposes

**src/components/:**
- Purpose: React components for all UI screens and features
- Contains: Functional components for game flow, team selection, leaderboard, admin
- Key files:
  - `App.jsx` - Root layout with view switching and navigation
  - `HomeScreen.jsx` - Team selection and PIN entry flow
  - `StopFlow.jsx` - Dispatcher component showing appropriate card for current stop
  - `PasswordCard.jsx` - Password unlock interface with error feedback
  - `QuestionCard.jsx` - Question input with accepted answer validation
  - `RiddleCard.jsx` - Riddle display with hint timer and photo capture
  - `CompletionScreen.jsx` - Hunt completion summary with elapsed time
  - `Leaderboard.jsx` - Team rankings from backend
  - `AdminPanel.jsx` - Password-protected admin dashboard
  - `HintTimer.jsx` - Countdown timer before hint reveal
  - `PhotoCapture.jsx` - Camera interface for evidence photos
  - `TeamPin.jsx` - PIN entry verification modal
  - `LineItem.jsx` - Leaderboard entry component

**src/data/:**
- Purpose: Static game configuration
- Contains: Hunt definition with teams, stops, questions, riddles
- Key files:
  - `hunt.json` - Full game data structure (teams, stops, prompts)

**src/lib/:**
- Purpose: Utility modules for external integrations and helpers
- Contains: Supabase client, sync logic, photo storage, audio generation
- Key files:
  - `supabase.js` - Supabase client initialization with env var checking
  - `sync.js` - Progress synchronization with offline queue (localStorage)
  - `photos.js` - Photo persistence (IndexedDB) and Supabase upload with retry
  - `sounds.js` - Web Audio API tone synthesis and playback

**src/store/:**
- Purpose: Centralized state management
- Contains: Zustand store definition
- Key files:
  - `gameStore.js` - Game state, actions, and localStorage persistence

**public/icons/:**
- Purpose: PWA manifest icons
- Contains: PNG icons at 192x192 and 512x512 sizes
- Usage: Specified in vite.config.js PWA manifest

## Key File Locations

**Entry Points:**
- `src/main.jsx` - React root mount point, imports App and styles
- `index.html` - HTML template with `<div id="root"></div>`
- `src/App.jsx` - Application logic router (admin vs game, team selection)

**Configuration:**
- `package.json` - Scripts, dependencies, module type
- `vite.config.js` - Vite + React + Tailwind + PWA plugins, caching strategies
- `eslint.config.js` - Linting rules
- `.env.example` - Template for required env vars: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_ADMIN_PASSWORD`

**Core Logic:**
- `src/store/gameStore.js` - Game state machine (team selection → stop progression → completion)
- `src/lib/sync.js` - Backend sync with offline resilience
- `src/data/hunt.json` - Game definitions (teams, stops, questions, riddles)

**Styling:**
- `src/index.css` - Custom Tailwind theme (easter-purple, easter-pink colors), animations (shake, slide-up, pulse-glow)

**Testing:**
- No test files present in codebase

## Naming Conventions

**Files:**
- Components: PascalCase (e.g., `PasswordCard.jsx`, `HomeScreen.jsx`)
- Utilities: camelCase (e.g., `gameStore.js`, `supabase.js`)
- Data: descriptive lowercase (e.g., `hunt.json`)
- Tests: `*.test.js` or `*.spec.js` (not present)

**Directories:**
- Feature/module directories: lowercase plural (e.g., `components`, `lib`, `store`, `data`)
- Nested: one level deep (no nested subdirectories in src)

**Components:**
- React components use PascalCase and exported as default
- Props passed explicitly (no destructuring at import)
- Hooks imported from react and store

**Functions:**
- Store actions: camelCase imperative verbs (selectTeam, completeStop, unlockPassword)
- Utility functions: camelCase (playCorrectPassword, syncProgress, savePhoto)
- Event handlers: camelCase `handle{Action}` pattern (handleSubmit, handleCardTap)

**Variables:**
- State: camelCase (selectedTeam, currentStop, stopStates)
- Constants: UPPER_SNAKE_CASE for immutable config (QUEUE_KEY, DB_NAME, STORE_NAME)

**Types:**
- No TypeScript; plain JavaScript
- JSDoc comments rare; type inferred from usage

## Where to Add New Code

**New Feature (e.g., new stop card type):**
- Primary code: `src/components/{FeatureName}.jsx`
- Data config: Update `src/data/hunt.json` stops array
- Store actions: Add to `src/store/gameStore.js` if state needed
- Tests: Create `src/components/{FeatureName}.test.js` (following existing test patterns)

**New Component/Module:**
- UI components: `src/components/{ComponentName}.jsx`
- Utility modules: `src/lib/{moduleName}.js` (if integration or external service)
- Store slices: Add to `src/store/gameStore.js` (single centralized store)

**New Integration:**
- Supabase table queries: `src/lib/supabase.js` or dedicated integration file
- Async operations: Wrap in sync module or place in component with store dispatch
- External API: Create module in `src/lib/{serviceName}.js` with error handling

**Utilities/Helpers:**
- Shared helpers: `src/lib/` directory
- Component-specific logic: Keep inline in component file
- Custom hooks: Define in component file or `src/lib/` if reused

## Special Directories

**dist/:**
- Purpose: Production build output
- Generated: Yes (via `npm run build`)
- Committed: No (in .gitignore)

**.planning/:**
- Purpose: GSD documentation and phase planning
- Generated: By orchestrator/mapper
- Committed: Yes (tracks planning history)

**node_modules/:**
- Purpose: Installed dependencies
- Generated: Yes (via `npm install`)
- Committed: No (in .gitignore)

**supabase/:**
- Purpose: Supabase project configuration
- Generated: Partially (migrations created locally)
- Committed: Yes (version control for schema)

**public/:**
- Purpose: Static assets served at root
- Generated: No
- Committed: Yes (icons needed for PWA)

## Import Patterns

**React/Hooks:**
```javascript
import { useState, useEffect } from 'react';
import { useGameStore } from '../store/gameStore';
```

**Components:**
```javascript
import HomeScreen from './components/HomeScreen';
import StopFlow from './components/StopFlow';
```

**Utilities:**
```javascript
import { syncProgress } from '../lib/sync';
import { savePhoto, getPhotoUrl } from '../lib/photos';
import { playCorrectPassword } from '../lib/sounds';
```

**Data:**
```javascript
import huntData from '../data/hunt.json';
import { huntData } from '../store/gameStore'; // Re-exported from store
```

**No path aliases configured.** All imports use relative paths (../lib/, ../components/).

---

*Structure analysis: 2026-04-05*
