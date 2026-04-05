# Coding Conventions

**Analysis Date:** 2026-04-05

## Naming Patterns

**Files:**
- React components: PascalCase, `.jsx` extension (e.g., `HomeScreen.jsx`, `PasswordCard.jsx`)
- Utility/library files: camelCase, `.js` extension (e.g., `gameStore.js`, `supabase.js`)
- Directories: lowercase with hyphens for multi-word directories where needed (e.g., `components/`, `lib/`, `store/`)

**Functions:**
- Named exports use camelCase: `handleSubmit`, `fetchProgress`, `savePhoto`, `playCorrectAnswer`
- Handler functions follow `handle` prefix pattern: `handleCardTap`, `handleLogin`, `handleCapture`, `handleComplete`
- Async functions use same camelCase: `fetchData`, `uploadPhoto`, `getPhoto`
- Helper/utility functions use camelCase: `emptyRow`, `getTeamMeta`, `formatElapsed`, `formatSeconds`

**Variables:**
- State variables use camelCase: `selectedTeam`, `currentStop`, `stopStates`, `loading`, `offline`
- Boolean flags use `is` or imperative naming: `unlocked`, `error`, `shaking`, `authed`, `saved`
- Event handler callbacks use `on` prefix: `onTeamSelect`, `onSuccess`, `onBack`
- React hooks follow React conventions: `useState`, `useEffect`, `useRef`, `useGameStore`

**Types/Data:**
- No explicit TypeScript; React prop objects are untyped (Duck typing)
- Constants use UPPER_SNAKE_CASE: `HINT_DELAY_MS`, `QUEUE_KEY`, `DB_NAME`, `STORE_NAME`

## Code Style

**Formatting:**
- No explicit Prettier config; ESLint provides baseline rules
- Indentation: 2 spaces (inferred from source files)
- Line breaks: Components use implicit JSX formatting with multi-line expressions

**Linting:**
- Tool: ESLint 9.39.4 with flat config in `eslint.config.js`
- Config extends `@eslint/js`, `react-hooks`, `react-refresh`
- Key rule: `'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]' }]`
  - Allows constants and component-level uppercase names to be unused
- No TypeScript linting

**Semicolons:**
- Semicolons used throughout (not ASI)

**Quote Style:**
- Single quotes preferred in code (import statements use single quotes)
- Template literals used for multi-line strings and interpolation

## Import Organization

**Order:**
1. React/framework imports: `import { useState } from 'react'`
2. Third-party libraries: `import { create } from 'zustand'`, `import confetti from 'canvas-confetti'`
3. Local imports - stores: `import { useGameStore } from '../store/gameStore'`
4. Local imports - components: `import HomeScreen from './components/HomeScreen'`
5. Local imports - utilities/lib: `import { syncProgress } from '../lib/sync'`
6. Assets/data: `import huntData from '../data/hunt.json'`

**Path Aliases:**
- Relative paths used throughout (e.g., `../`, `./`)
- No path alias configuration in place
- Imports reference actual relative file structure

## Error Handling

**Patterns:**
- Try-catch blocks used for async operations: `uploadPhoto()`, `fetchData()`, `savePhoto()`
- Silent fallback on catch: comments state "// Silent fallback" or "// Will retry later"
- Example from `photos.js`:
  ```javascript
  try {
    const { error } = await supabase.storage.from('photos').upload(path, photo.blob);
    if (!error) {
      // Mark as uploaded
    }
  } catch {
    // Will retry later
  }
  ```
- No explicit error notifications to user in catch blocks (queue for retry instead)
- Error states in components use boolean flags: `const [error, setError] = useState(false)`

**Error Display:**
- Components show error messages via conditional rendering:
  ```javascript
  {error && (
    <p className="text-red-500 text-center mt-3 font-medium animate-slide-up">
      Not quite! Try again.
    </p>
  )}
  ```

## Logging

**Framework:** Console methods (`console.error`)

**Patterns:**
- Minimal logging throughout codebase
- Only error logging used: `console.error('Admin fetch error:', err)`
- Log calls appear in two places:
  - `AdminPanel.jsx:75`: `console.error('Admin fetch error:', err)`
  - `PhotoCapture.jsx:35`: `console.error('Photo save failed:', err)`
- No info/debug logging; no logging framework like Winston or Pino
- Audio context errors caught silently: `catch { // Audio not available — silent fallback }`

## Comments

**When to Comment:**
- Inline comments explain non-obvious logic
- State transitions documented: `// Hunt complete`, `// No team selected — show home`
- Complex conditionals explained: `// If resuming the same team, don't reset`
- Magic numbers explained: Comments on time values like `HINT_DELAY_MS = 10 * 60 * 1000 // 10 minutes`

**JSDoc/TSDoc:**
- Not used; no function documentation headers
- Props not explicitly documented
- Component purposes inferred from file names

**Comment Style:**
- Single-line comments: `// Comment`
- Multi-line rarely used
- Markdown-style comment blocks not used
- Comments are pragmatic, not ceremonial

## Function Design

**Size:**
- Functions generally stay under 50 lines
- Components typically 30-100 lines
- Long logic chains broken into smaller helper functions (e.g., `handleCardTap`, `handlePinSuccess`, `formatTime`)

**Parameters:**
- Minimal parameters; destructuring from props common:
  ```javascript
  export default function QuestionCard({ team, stop })
  ```
- Event handlers receive event directly: `function handleSubmit(e)`
- Store selectors use arrow functions: `const selectedTeam = useGameStore((s) => s.selectedTeam)`

**Return Values:**
- Functions return explicitly; early returns common in components
- Components return JSX or `null` for conditional rendering
- Utility functions return Promises for async operations
- Store actions return undefined (mutations via `set()`)

## Module Design

**Exports:**
- Default exports for React components:
  ```javascript
  export default function HomeScreen({ onTeamSelect })
  ```
- Named exports for utilities:
  ```javascript
  export function savePhoto(teamId, stopNumber, blob)
  export function queueProgressUpdate(data)
  export { huntData }
  ```

**Barrel Files:**
- Not used; imports target specific modules directly
- Example: `import { useGameStore, huntData } from '../store/gameStore'` (dual export from same file)

**File Responsibilities:**
- Components contain UI logic and local state
- Store (`gameStore.js`) contains game state and actions
- Lib utilities (`sync.js`, `photos.js`, `sounds.js`, `supabase.js`) handle specific concerns
- Data (`hunt.json`) imported directly

## Component Patterns

**State Management:**
- Zustand store for global game state: `useGameStore`
- Local React state for UI-only state: `useState` for form inputs, temporary flags
- No Redux, Context API, or other state management

**Side Effects:**
- `useEffect` used for:
  - Polling data: `setInterval(fetchProgress, 30000)`
  - Event listeners: `window.addEventListener('online', handleOnline)`
  - Subscriptions: Supabase realtime: `supabase.channel('...').on(...).subscribe()`

**Props Drilling:**
- Minimal; most state accessed via `useGameStore` directly
- Props used for component-specific config (e.g., `team`, `stop` passed to cards)

## Testing Patterns

- No tests present in codebase
- No test configuration (Jest, Vitest)
- No mocking patterns established
- No test utilities or fixtures

---

*Convention analysis: 2026-04-05*
