# External Integrations

**Analysis Date:** 2026-04-05

## APIs & External Services

**Database & Backend:**
- Supabase - Backend-as-a-service for database and file storage
  - SDK/Client: `@supabase/supabase-js` 2.101.1
  - Auth: Environment variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`)
  - API: REST API accessed via JavaScript SDK
  - Fallback: Application continues offline with local-only state if Supabase is not configured

## Data Storage

**Databases:**
- Supabase PostgreSQL Database
  - Connection: Configured via `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
  - Client: @supabase/supabase-js SDK
  - Primary table: `team_progress` - Stores team progress data (current_stop, stops_completed, timestamps)
  - Configuration: `src/lib/supabase.js` creates client with optional fallback to null if unconfigured
  - Progress Sync:
    - Location: `src/lib/sync.js`
    - Handles upserts to `team_progress` table
    - Failed sync operations queued to localStorage with key `easter_hunt_sync_queue`
    - Queue persists across offline periods and flushes when connection restored

**File Storage:**
- Supabase Storage bucket named `photos`
  - Stores team photos from stops
  - Path structure: `{teamId}/stop_{stopNumber}.{jpg|png}`
  - Implementation: `src/lib/photos.js`
  - Fallback: If offline or Supabase unconfigured, photos stored locally in IndexedDB only

**Local Storage:**
- Browser localStorage
  - Zustand game state persistence (key: `easter-hunt-game`)
  - Progress sync queue (key: `easter_hunt_sync_queue`)
  - Admin authentication state

**Local Databases:**
- IndexedDB
  - Database: `easter_hunt_photos`
  - Store: `photos`
  - Purpose: Local photo storage before upload to Supabase
  - Schema: Records with `key`, `teamId`, `stopNumber`, `blob`, `uploaded`, `savedAt` fields
  - Implementation: `src/lib/photos.js`
  - Photo Upload Flow:
    1. Photo captured and saved to IndexedDB via `savePhoto()`
    2. Immediately attempts upload to Supabase
    3. On success, marks as uploaded in IndexedDB
    4. On failure, retries when connection returns (`online` event listener)
    5. Admin can view photos from storage bucket

**Caching:**
- Workbox (PWA) with NetworkFirst strategy for Supabase API/Storage
  - Supabase REST API cache: max 50 entries, 1-hour expiration, 5-second network timeout
  - Supabase Storage cache: max 100 entries, 24-hour expiration, 10-second network timeout
  - Configured in `vite.config.js` under `VitePWA` plugin

## Authentication & Identity

**Admin Auth Provider:**
- Custom password-based authentication
  - Implementation: Environment variable `VITE_ADMIN_PASSWORD`
  - Method: Plain password comparison (not for production)
  - Location: `src/components/AdminPanel.jsx` checks password against `import.meta.env.VITE_ADMIN_PASSWORD`
  - Used for: Admin panel access to view team progress and photos

**Supabase Anonymous Auth:**
- Uses Supabase's anonymous/public API key (no user authentication required)
- Allows unauthenticated REST API access and storage operations
- Row-level security (RLS) policies should be configured in Supabase for production

## Monitoring & Observability

**Error Tracking:**
- None detected - Errors handled locally with silent fallbacks
- Supabase errors logged to console in development only

**Logs:**
- Console logging for development
- Sound errors silently fallback to no audio (see `src/lib/sounds.js`, `src/lib/photos.js`)
- Network errors handled with localStorage queue system

## CI/CD & Deployment

**Hosting:**
- Static hosting only (Vite-generated SPA)
- No backend server required
- CDN-compatible

**CI Pipeline:**
- None detected - No GitHub Actions or CI configuration found
- Build: `npm run build` creates optimized production bundle
- Preview: `npm run preview` serves built app locally

**Build Output:**
- Generated to `dist/` directory
- Includes PWA service worker manifest and assets
- Icons: Pre-generated PWA icons in `public/icons/`

## Environment Configuration

**Required env vars:**
```
VITE_SUPABASE_URL        # Supabase project URL (format: https://xxxxx.supabase.co)
VITE_SUPABASE_ANON_KEY   # Supabase anonymous API key
VITE_ADMIN_PASSWORD      # Custom password for /admin panel access
```

**Secrets location:**
- `.env` file (not committed, use `.env.example` as template)
- Admin password can alternatively be set in environment before build

**Optional Features:**
- If `VITE_SUPABASE_URL` or `VITE_SUPABASE_ANON_KEY` missing: App works offline-only
  - `isSupabaseConfigured()` check gates all remote operations
  - All sync/upload functions gracefully skip if unconfigured

## Webhooks & Callbacks

**Incoming:**
- None - Client-side only application

**Outgoing:**
- Progress syncs to Supabase via REST API upsert (not webhooks)
- Photo uploads to Supabase storage via REST API (multipart upload)
- Network connectivity listeners:
  - `window.addEventListener('online')` - Triggers `flushQueue()` and `uploadPendingPhotos()` in `sync.js` and `photos.js`

## Data Flow Summary

**Game Progress:**
1. User selects team → `selectTeam()` triggers sync
2. User completes stop → `completeStop()` updates local state
3. `syncProgress()` called → if online, upserts to `team_progress` table
4. If offline or error → queued to localStorage
5. On reconnect → queue auto-flushes via `flushQueue()`

**Photo Capture:**
1. Photo taken → saved to IndexedDB via `savePhoto()`
2. Immediately attempts Supabase upload
3. If offline → stored locally with `uploaded: false` flag
4. On reconnect → `uploadPendingPhotos()` retries all failed uploads

**Admin View:**
1. Visit `/admin` → authenticate with password
2. Polls `team_progress` every 15 seconds
3. Lists photos from `photos` bucket via Supabase storage API

---

*Integration audit: 2026-04-05*
