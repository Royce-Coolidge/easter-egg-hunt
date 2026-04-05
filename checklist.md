# Easter Egg Hunt — Deploy Checklist

## 1. Game Content
- [ ] Edit `src/data/hunt.json` with real passwords, questions, riddles, hints, and WhatsApp forfeits
- [ ] Update team names, emojis, colours, and PINs if needed
- [ ] Double-check `acceptedAnswers` arrays — add all reasonable spellings/variations

## 2. PWA Icons
- [ ] Replace `public/icons/icon-192.png` with a real 192x192 Easter-themed icon
- [ ] Replace `public/icons/icon-512.png` with a real 512x512 Easter-themed icon

## 3. Supabase (optional — skip if you don't need cross-device leaderboard)
- [ ] Create a free project at [supabase.com](https://supabase.com)
- [ ] Go to SQL Editor → paste and run `supabase/schema.sql`
- [ ] Enable Realtime for `team_progress` table:
  1. In your Supabase dashboard, click **Database** in the left sidebar
  2. Click **Publications** (under DATABASE MANAGEMENT)
  3. Click on the `supabase_realtime` publication
  4. Find `team_progress` in the table list and toggle it **ON**
  5. Save changes
- [ ] Go to Project Settings → API → copy the **URL** and **anon public** key

## 4. Environment Variables
- [ ] Create `.env` in the project root (copy from `.env.example`):
  ```
  VITE_SUPABASE_URL=https://your-project.supabase.co
  VITE_SUPABASE_ANON_KEY=your-anon-key
  VITE_ADMIN_PASSWORD=choose-a-password
  ```
- [ ] If skipping Supabase, just set `VITE_ADMIN_PASSWORD` (the app handles missing Supabase gracefully)

## 5. Local Smoke Test
- [ ] `npm install --legacy-peer-deps` (needed because vite-plugin-pwa@1.2.0 doesn't declare Vite 8 support yet)
- [ ] `npm run dev`
- [ ] Select a team, enter the PIN, play through a couple of stops
- [ ] Check the leaderboard updates
- [ ] Visit `/admin` and log in with your admin password
- [ ] `npm run build` — confirm zero errors

## 6. Push to GitHub
- [ ] `git init && git add -A && git commit -m "Initial commit"`
- [ ] Create a repo on GitHub
- [ ] `git remote add origin <repo-url> && git push -u origin main`
- [ ] Confirm `.env` is in `.gitignore` (it is not tracked — don't commit secrets)

## 7. Deploy to Vercel
- [ ] Go to [vercel.com](https://vercel.com) → Add New Project → Import your GitHub repo
- [ ] Framework Preset: **Vite** (should auto-detect)
- [ ] Add environment variables in Vercel dashboard:
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`
  - `VITE_ADMIN_PASSWORD`
- [ ] Deploy

## 8. Pre-Hunt Device Setup
- [ ] Open the Vercel URL on each team's device while on WiFi
- [ ] Tap "Add to Home Screen" when prompted (or via browser menu)
- [ ] Put the device in airplane mode and confirm the app still loads and works
- [ ] Turn WiFi back on

## 9. Hunt Day
- [ ] Each team opens the app, taps their team card, enters their PIN
- [ ] Monitor progress at `/admin` or on the leaderboard
- [ ] Have fun!
