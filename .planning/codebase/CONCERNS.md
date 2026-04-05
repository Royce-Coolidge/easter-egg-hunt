# Codebase Concerns

**Analysis Date:** 2026-04-05

## Tech Debt

**Admin Password Hardcoded Default:**
- Issue: `AdminPanel.jsx` uses `VITE_ADMIN_PASSWORD` env var with fallback to hardcoded `'admin'` string
- Files: `src/components/AdminPanel.jsx` (line 12)
- Impact: If env var is not set, anyone accessing `/admin` can log in with default password. No rate limiting or lockout mechanism exists.
- Fix approach: Remove hardcoded default, make it required to set env var. Add rate limiting or temporary lockout after N failed attempts.

**Photo Upload Without Error Recovery:**
- Issue: `uploadPhoto()` silently fails with bare `catch {}` blocks, no retry mechanism or user feedback
- Files: `src/lib/photos.js` (lines 54-78)
- Impact: Photos may fail to upload to Supabase but user sees "Photo saved!" confirmation. No indication that remote sync failed. Queue system exists but is fire-and-forget.
- Fix approach: Implement exponential backoff retry with max attempts. Surface upload status in UI (pending/failed state). Consider adding upload progress indicator.

**Sync Queue Never Purged:**
- Issue: `sync.js` queues progress updates but never removes old entries or handles stale data
- Files: `src/lib/sync.js` (lines 17-25)
- Impact: Queue could grow unbounded over long game sessions. Entries queued_at timestamp is recorded but never checked for staleness. Could cause memory issues in long-running sessions.
- Fix approach: Add max queue size. Implement TTL for queued items (e.g., discard entries older than 24 hours). Add cleanup on successful flush.

**IndexedDB Photo Cleanup Missing:**
- Issue: Photos are stored in IndexedDB permanently with no cleanup mechanism
- Files: `src/lib/photos.js` (entire file)
- Impact: Photos accumulate indefinitely, consuming device storage. Teams can repeatedly upload to same stop, creating duplicates. Device storage exhaustion could break app.
- Fix approach: Implement automatic cleanup (delete uploaded photos after N days or when quota reached). Add UI to manually clear photo history per stop/team.

## Known Bugs

**PhotoCapture useState Hook Misuse:**
- Symptoms: Photo preview on mount doesn't work reliably. Component may not load existing photo URL on first render.
- Files: `src/components/PhotoCapture.jsx` (line 14)
- Trigger: User navigates back to RiddleCard after capturing photo - preview may not load
- Issue: `useState()` is called instead of `useEffect()`. This runs on every render, not on mount. Should be `useEffect(() => { ... }, [])`.
- Workaround: Refresh page to reload photo

**Admin Photo Fetching Not Awaited:**
- Symptoms: Photos may not appear in admin panel or appear with delay
- Files: `src/components/AdminPanel.jsx` (lines 59-71)
- Trigger: Admin fetches photos right after fetching team progress
- Issue: `getPublicUrl()` is called without `await` (line 65-67). Promise is created but not awaited, executes asynchronously while loop continues.
- Workaround: Manually refresh admin panel to reload photos

**Leaderboard Time Calculation Inconsistency:**
- Symptoms: Elapsed time may differ between Leaderboard and AdminPanel for same team/stop
- Files: `src/components/Leaderboard.jsx` vs `src/components/AdminPanel.jsx`
- Trigger: When team is actively playing and leaderboard is open
- Issue: Leaderboard calculates elapsed time with `Date.now() - startedAt` (line 127) while AdminPanel uses `total_time_seconds` from database or calculates locally. Local calculation doesn't account for time spent in previous sessions if game was paused/resumed.
- Workaround: Wait for game to complete - `total_time_seconds` becomes accurate

## Security Considerations

**Passwords Exposed in hunt.json:**
- Risk: All stop passwords are hardcoded in `src/data/hunt.json`. If repository is ever made public or accessed, all passwords are compromised.
- Files: `src/data/hunt.json` (all password fields)
- Current mitigation: Only deployed to trusted device in private app context. Repository is not public.
- Recommendations: (1) Move passwords to backend/Supabase. (2) If keeping in client, add obfuscation layer (e.g., hash + salt). (3) Implement read-only rules on hunt.json in git to prevent accidental commits of sensitive versions. (4) Add pre-commit hook to scan for common password patterns.

**Team Pins Stored Plaintext:**
- Risk: Team selection via PIN (line 8 in hunt.json) is plaintext. No rate limiting on PIN guessing.
- Files: `src/data/hunt.json`, `src/components/TeamPin.jsx`
- Current mitigation: Only 4-digit pins, limited number of teams in private game context.
- Recommendations: (1) Add PIN validation rate limiting (max attempts per minute). (2) Implement exponential backoff after N wrong attempts. (3) Consider hashing pins server-side if scaling to public/untrusted environments.

**Admin Password Transmitted Plaintext:**
- Risk: Admin password sent as plaintext form input to client-side check (no HTTPS enforcement in dev, though production deployment would use HTTPS).
- Files: `src/components/AdminPanel.jsx` (lines 14-20)
- Current mitigation: Client-side only, private device context. HTTPS will be required in production.
- Recommendations: (1) Move admin auth to backend with proper session management. (2) Implement server-side password validation with rate limiting. (3) Use secure session tokens instead of password on every page load.

**Supabase Anon Key Exposed in Build:**
- Risk: `VITE_SUPABASE_ANON_KEY` is required for browser (by design), but if RLS (Row Level Security) is not properly configured, anyone with the key can access/modify database.
- Files: `src/lib/supabase.js` (line 4)
- Current mitigation: Supabase RLS policies should restrict access. Team progress upsert uses onConflict key-based merge.
- Recommendations: (1) Verify RLS policies on `team_progress` and `photos` tables restrict writes to own team_id only. (2) Audit Supabase policies quarterly. (3) Add RLS policy tests to CI/CD.

**No CSRF/XSRF Protection:**
- Risk: Admin panel form has no CSRF token. Could be exploited if accessed from compromised context.
- Files: `src/components/AdminPanel.jsx` (lines 120-136)
- Current mitigation: Private deployment, no remote attackers in current context.
- Recommendations: (1) If scaling to web, add CSRF token generation and validation. (2) Use SameSite cookie attribute. (3) Implement nonce-based form validation.

## Performance Bottlenecks

**Admin Panel Photo Loading O(n²):**
- Problem: For each team, the component queries photos for that team. This is nested looping: outer loop over teams, inner async call per team.
- Files: `src/components/AdminPanel.jsx` (lines 58-72)
- Cause: Sequential async/await in loop. List all photos (line 51), then for each team query photos in that folder. Could be 10+ requests if 10 teams.
- Improvement path: (1) Query all photos once with folder prefix filtering. (2) Batch fetch metadata in single request. (3) Add pagination/lazy loading for photos. (4) Cache results with TTL.

**Leaderboard Rerenders Every Second:**
- Problem: `useEffect` sets interval that rerenders component every 1000ms even when data hasn't changed
- Files: `src/components/Leaderboard.jsx` (lines 142-146)
- Cause: State tick update triggers full component render. Elapsed time display updates but other data unchanged.
- Improvement path: (1) Extract elapsed time display to separate memoized component. (2) Use `useCallback` to prevent unnecessary interval resets. (3) Only rerender time display, not entire leaderboard.

**Zustand Store Triggers Full Component Trees:**
- Problem: Game store uses direct Zustand selectors throughout. Each selector subscription can cause rerenders.
- Files: Multiple components selecting from `useGameStore`
- Cause: No memoization on selectors. Components rerender on any store mutation.
- Improvement path: (1) Add `useShallow` middleware to prevent unnecessary updates. (2) Memoize selectors with `useCallback`. (3) Split store into smaller focused stores.

## Fragile Areas

**Zustand Persist Middleware State Coupling:**
- Files: `src/store/gameStore.js` (lines 10-177)
- Why fragile: Store persists all state to localStorage including `selectedTeam`. On app open, it auto-restores team. If player's game state is corrupted in localStorage, entire game becomes unplayable. No recovery mechanism or state validation on load.
- Safe modification: (1) Wrap persist initialization with try/catch. (2) Validate loaded state against huntData. (3) Add state version/migration for schema changes. (4) Implement factory reset button.
- Test coverage: No tests for store persistence behavior

**Hunt Data JSON Depends on Exact Structure:**
- Files: `src/data/hunt.json`, used by `src/store/gameStore.js`, all game components
- Why fragile: Code assumes exact structure (teams array, stops array, specific field names). Adding/removing fields breaks the game silently.
- Safe modification: (1) Add runtime validation using Zod schema. (2) Validate JSON on app startup. (3) Add TypeScript types for Hunt structure. (4) Create schema migration system.
- Test coverage: No schema validation tests

**AudioContext Initialization Silent Fails:**
- Files: `src/lib/sounds.js` (lines 1-9, 24-27, 45-48)
- Why fragile: All audio functions wrap logic in bare try/catch with no error reporting. AudioContext creation can fail silently. Hard to debug audio issues.
- Safe modification: (1) Expose audio availability status. (2) Add logging for audio failures. (3) Create audio health check utility. (4) Degrade gracefully with user notification if audio unavailable.
- Test coverage: No audio tests

**Supabase Configuration Silent Fallback:**
- Files: `src/lib/supabase.js` (lines 6-9)
- Why fragile: If Supabase credentials are missing, `supabase` is null. Code checks `isSupabaseConfigured()` in some places but not all. Components could crash if they try to use null client.
- Safe modification: (1) Create wrapper functions that throw clear errors if not configured. (2) Add startup validation that logs clear warning. (3) Create Supabase client factory with better error messages. (4) Add fallback mock client for offline mode.
- Test coverage: No offline/misconfiguration tests

## Scaling Limits

**Inline Password String Matching:**
- Current capacity: Works for 12 stops per team with 10 teams (hardcoded defaults)
- Limit: As hunt grows (more stops, more teams), plaintext password lookup in each component becomes bottleneck. No indexing/hashing.
- Scaling path: (1) Move password validation to server. (2) Cache validated passwords in memory. (3) Add password attempt throttling. (4) Use secure comparison (constant-time) for password matching to prevent timing attacks.

**LocalStorage Queue Unbounded:**
- Current capacity: Typical queue entry is ~300 bytes. LocalStorage limit is 5-10MB. Can handle ~15000 entries before hitting limit.
- Limit: Long game sessions with offline periods could accumulate entries. Mobile devices have lower limits.
- Scaling path: (1) Implement automatic queue pruning (max 1000 entries). (2) Add quota tracking. (3) Migrate to IndexedDB for offline cache. (4) Add server-side sync validation to avoid duplicate submissions.

**IndexedDB Photo Storage Unbounded:**
- Current capacity: Photos per team per stop. Typical compressed phone photo ~1-2MB. IndexedDB limit is 50-100MB per app, can grow to available disk.
- Limit: Device storage exhaustion. No automatic cleanup of uploaded photos.
- Scaling path: (1) Implement automatic photo deletion after upload confirmation. (2) Add client-side photo compression. (3) Limit photo size/count per team. (4) Add storage quota warnings.

**Supabase Real-time Channel Scaling:**
- Current capacity: Single realtime subscription for `team_progress` table. Works for <20 teams.
- Limit: Realtime subscriptions have message rate limits. Large number of teams or frequent updates could hit rate limits.
- Scaling path: (1) Implement request debouncing on client. (2) Switch to polling with longer intervals for many teams. (3) Add backpressure handling. (4) Upgrade Supabase realtime plan if scaling beyond 50 teams.

## Dependencies at Risk

**No Test Framework:**
- Risk: Zero test coverage. Changes can break functionality silently. Hard to refactor safely.
- Impact: Bug fixes require manual testing. Regression risk is high.
- Migration plan: Add Vitest + React Testing Library. Start with critical paths (auth, game flow, data sync). Aim for 70%+ coverage.

**Audio/Confetti Bare Try-Catch:**
- Risk: canvas-confetti and howler.js used minimally. Sound synthesis is custom with no fallback library. Audio failures are silent.
- Impact: Audio unavailable but no user indication. Confetti errors could break animations.
- Migration plan: (1) Add explicit error handling with user-facing fallback. (2) Consider adding alternative audio library (Howler.js is already a dependency but unused). (3) Implement feature detection at startup.

**No TypeScript:**
- Risk: JavaScript-only codebase. Type errors caught at runtime only. Hard to refactor safely.
- Impact: IDE autocomplete is limited. Props validation relies on developer discipline. Store types are implicit.
- Migration plan: (1) Migrate to TypeScript incrementally (start with utils). (2) Add JSDoc annotations as interim solution. (3) Create runtime validation with Zod for critical data (hunt.json, store state).

## Missing Critical Features

**No Offline First State Sync:**
- Problem: If offline during game, progress updates queue but are not visible in leaderboard until sync. Can cause confusion about actual progress.
- Blocks: Can't show accurate real-time leaderboard for all teams when some are offline
- Recommendation: Implement optimistic updates + merge conflict resolution for offline scenarios

**No Error Boundary:**
- Problem: Component crashes propagate to entire app. No crash recovery.
- Blocks: Single component error breaks the game
- Recommendation: Add React Error Boundary wrapper with fallback UI and recovery action

**No Input Validation/Sanitization:**
- Problem: Password/answer inputs accepted as-is. No length limits, no XSS protections.
- Blocks: Could lead to DoS or XSS if deployed to untrusted environment
- Recommendation: Add input validation (max length, character restrictions)

**No Loading State for Async Operations:**
- Problem: Photo upload, Supabase sync, admin fetch have loading states, but not consistently. Some async operations show no feedback.
- Blocks: User doesn't know if action is pending or failed
- Recommendation: Add skeleton loaders, spinners, and error messages to all async operations

## Test Coverage Gaps

**Zustand Store Mutations:**
- What's not tested: selectTeam, unlockPassword, answerQuestion, completeStop, resetTeam state transitions
- Files: `src/store/gameStore.js`
- Risk: Store mutations could produce invalid state (e.g., currentStop > totalStops). Invalid state cascades to all components reading it.
- Priority: High - store is single source of truth

**Game Flow State Machine:**
- What's not tested: Transition sequences (password → question → riddle → complete). Enum-like state progression.
- Files: `src/components/StopFlow.jsx` depends on stop state progression
- Risk: Could get stuck in invalid state (e.g., questionAnswered=true but passwordUnlocked=false). Hard to debug from UI.
- Priority: High - blocks game progression

**Supabase Sync Error Scenarios:**
- What's not tested: Network timeout, Supabase down, malformed response, auth failure, rate limit
- Files: `src/lib/sync.js`, `src/components/AdminPanel.jsx`, `src/components/Leaderboard.jsx`
- Risk: Unhandled errors could silently fail or crash app. Queue could grow indefinitely if flushQueue() always fails.
- Priority: Medium - affects data integrity and UX

**Offline Mode Behavior:**
- What's not tested: Complete offline session, coming back online mid-game, sync conflicts
- Files: Multiple components checking `navigator.onLine`
- Risk: Queue management could fail. Data corruption if two clients sync conflicting updates.
- Priority: High - feature is core use case (hunts may span areas with no signal)

**Photo Upload/Download:**
- What's not tested: Upload success/failure, URL generation, storage permissions, IndexedDB access
- Files: `src/lib/photos.js`
- Risk: Photos silently fail to upload but show as "saved". IndexedDB could be inaccessible in private browsing mode.
- Priority: High - impacts user-facing feature (photo evidence)

**Admin Panel Data Consistency:**
- What's not tested: Admin fetch lag, stale data, photo metadata mismatch, team reset side effects
- Files: `src/components/AdminPanel.jsx`
- Risk: Admin could view incorrect leaderboard. Reset could fail silently. Photos could be orphaned.
- Priority: Medium - affects game operations

---

*Concerns audit: 2026-04-05*
