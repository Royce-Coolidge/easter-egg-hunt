# Testing Patterns

**Analysis Date:** 2026-04-05

## Test Framework

**Status:** No tests present

The codebase contains **zero test files** in the `src/` directory. No test runner is configured.

**Runner:**
- Not installed
- No Jest, Vitest, Playwright, or similar test framework configured

**Build/Run Commands:**
```bash
npm run dev              # Start development server (Vite)
npm run build           # Production build
npm run lint            # Run ESLint
npm run preview         # Preview production build
```

Note: No `npm test` or test-related scripts in `package.json`

**Assertion Library:**
- Not applicable (no tests)

## Test File Organization

**Location:**
- Not established

**Naming:**
- Not established

**Structure:**
- Not established

## Test Types

**Unit Tests:**
- Not implemented
- No test fixtures for utilities (e.g., `sync.js`, `photos.js`)
- No test coverage for store actions (`gameStore.js`)
- No tests for component logic

**Integration Tests:**
- Not implemented
- No Supabase mock tests
- No offline/online behavior tests
- No photo upload/download integration tests

**E2E Tests:**
- Not implemented
- No Playwright or Cypress configuration
- No user flow testing

## Code Areas Without Tests

**High Priority (Complex Logic):**

1. **`src/lib/sync.js` - Progress Synchronization:**
   - Queue management logic (add, retrieve, flush)
   - Conflict resolution (upsert on `team_id`)
   - Offline fallback behavior
   - Online detection and retry mechanism
   - No tests for data consistency or duplicate prevention

2. **`src/lib/photos.js` - IndexedDB Photo Storage:**
   - Database initialization and schema management
   - Photo save/retrieve operations
   - Upload retry logic
   - No tests for blob handling or storage limits
   - No tests for upload failure scenarios

3. **`src/store/gameStore.js` - Game State Management:**
   - Team selection and reset logic
   - Stop completion sequencing
   - Time calculation (`getElapsedSeconds`)
   - State persistence via Zustand middleware
   - No tests for state transitions or edge cases

4. **`src/components/Leaderboard.jsx` - Data Merging:**
   - Complex `getMergedTeams()` function merges local and remote progress
   - Real-time Supabase channel subscription
   - No tests for synchronization or stale data handling
   - No tests for offline display behavior

**Medium Priority (Interactions):**

5. **`src/components/HintTimer.jsx` - Timer Logic:**
   - 10-minute countdown calculation
   - Interval management and cleanup
   - No tests for timer accuracy or edge cases

6. **Password/Question/Riddle Cards:**
   - Answer validation (case-insensitive comparison)
   - Confetti and sound effects triggering
   - No tests for incorrect answer handling

7. **`src/components/AdminPanel.jsx` - Admin Functions:**
   - Team data fetching and display
   - Photo listing and URL generation
   - Team reset with confirmation
   - No tests for admin actions or error handling

## Mocking Strategy

**Framework:** Not established

**What Would Need Mocking (if tests were added):**

1. **Supabase Client:**
   - Mock `supabase.from().select()` for progress queries
   - Mock `supabase.storage.from().upload()` for photo uploads
   - Mock real-time `.channel().on().subscribe()`
   - See `src/lib/supabase.js` where Supabase is initialized

2. **IndexedDB:**
   - Mock `indexedDB.open()` for photo storage operations
   - See `src/lib/photos.js` which implements raw IndexedDB API

3. **Audio Context:**
   - Mock `window.AudioContext` for sound effects
   - See `src/lib/sounds.js` which uses Web Audio API

4. **Browser APIs:**
   - Mock `navigator.onLine` for offline detection
   - Mock `localStorage` for queue storage
   - Mock `window.addEventListener` for online/offline events

5. **Zustand Store:**
   - Mock `useGameStore` hook for component testing
   - Reset store state between tests

**Example (Not Implemented):**
```javascript
// What a test setup might look like:
import { renderHook, act } from '@testing-library/react';
import { useGameStore } from '../store/gameStore';

// Would need to reset store before each test
beforeEach(() => {
  useGameStore.getState().resetTeam();
});

test('selectTeam updates selectedTeam', () => {
  const { result } = renderHook(() => useGameStore());
  act(() => {
    result.current.selectTeam('team-1');
  });
  expect(result.current.selectedTeam).toBe('team-1');
});
```

## Gaps in Coverage

**Critical Gaps:**

1. **Offline Functionality:**
   - Sync queue persists and flushes correctly
   - Photos upload when connection restored
   - No automated tests for offline-first behavior

2. **Data Integrity:**
   - Team progress updates don't duplicate or lose data
   - Photo uploads complete reliably
   - IndexedDB transactions don't fail silently

3. **State Transitions:**
   - Hunt progression follows correct flow (password → question → riddle → complete)
   - Completing final stop correctly sets `completedAt`
   - Hint timer unlocks at correct time

4. **Real-time Collaboration:**
   - Leaderboard updates when other teams progress (Supabase subscription)
   - Admin panel reflects current team states
   - No race conditions when multiple clients update simultaneously

5. **Admin Panel:**
   - Password authentication works
   - Team reset actually clears progress
   - Photo display loads correctly from storage

## Recommendations for Test Implementation

**If tests were to be added (priority order):**

1. **Store Tests** (Unit):
   - Test `selectTeam`, `completeStop`, `resetTeam` state transitions
   - Test time calculations
   - Test persistence (localStorage integration)
   - Tool: Vitest (lightweight, fast for Zustand)

2. **Sync Module Tests** (Unit):
   - Test queue add/flush logic
   - Test online/offline transitions
   - Mock Supabase and localStorage
   - Tool: Vitest with mocking

3. **Component Tests** (Integration):
   - Test password/question/riddle card logic
   - Test StopFlow conditional rendering
   - Mock store and Supabase
   - Tool: Vitest + React Testing Library

4. **E2E Tests**:
   - Test full hunt workflow (select team → complete stops → finish)
   - Test offline flow → come online → sync
   - Test admin panel functions
   - Tool: Playwright or Cypress

**Test Stack Recommendation (if implementing):**
- Runner: Vitest (aligned with Vite)
- Component testing: React Testing Library
- E2E: Playwright
- Coverage: Aim for >80% on store and lib utilities, >60% on components

---

*Testing analysis: 2026-04-05*

**Note:** This codebase is a functional application with zero test coverage. Future development should prioritize tests for offline sync and data integrity features, as these are critical for reliability.
