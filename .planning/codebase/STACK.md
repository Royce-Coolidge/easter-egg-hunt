# Technology Stack

**Analysis Date:** 2026-04-05

## Languages

**Primary:**
- JavaScript (ES2020+) - Full application codebase (`.js`, `.jsx` files)
- JSX - React component templates in `.jsx` files

**Secondary:**
- CSS - Styling with Tailwind CSS integration

## Runtime

**Environment:**
- Node.js v24.2.0+ (verified available, package.json uses `"type": "module"`)

**Package Manager:**
- npm - Standard Node.js package manager
- Lockfile: `package-lock.json` present

## Frameworks

**Core:**
- React 19.2.4 - UI framework and component rendering
- React DOM 19.2.4 - DOM rendering for React
- React Router DOM 7.13.2 - Client-side routing and navigation

**State Management:**
- Zustand 5.0.12 - Lightweight state management with persistence middleware
  - Location: `src/store/gameStore.js`
  - Includes built-in persist middleware for localStorage

**Styling:**
- Tailwind CSS 4.2.2 - Utility-first CSS framework
- @tailwindcss/vite 4.2.2 - Vite plugin for Tailwind CSS integration
  - Custom theme colors defined in `src/index.css`

**Build & Dev Tools:**
- Vite 8.0.1 - Modern frontend build tool and dev server
- @vitejs/plugin-react 6.0.1 - React-specific Vite plugin with fast refresh

**Code Quality:**
- ESLint 9.39.4 - JavaScript linting and code quality
  - @eslint/js 9.39.4 - ESLint recommended config
  - eslint-plugin-react-hooks 7.0.1 - React hooks linting rules
  - eslint-plugin-react-refresh 0.5.2 - Fast refresh compliance checking
  - Config: `eslint.config.js` (flat config format)

**PWA & Offline Support:**
- vite-plugin-pwa 1.2.0 - Progressive Web App generation
  - Workbox integration for service workers
  - Manifest generation and caching strategies
  - Config in `vite.config.js`

## Key Dependencies

**Critical:**
- @supabase/supabase-js 2.101.1 - Database and file storage integration
  - Handles real-time progress sync and photo uploads
  - Location: `src/lib/supabase.js`

**Media & Effects:**
- canvas-confetti 1.9.4 - Celebratory confetti animations on correct answers
  - Used in: `src/components/RiddleCard.jsx`, `QuestionCard.jsx`, `CompletionScreen.jsx`, `PasswordCard.jsx`
- howler 2.2.4 - Audio playback library (in dependencies but not currently used in code)

**Utilities:**
- tslib 2.8.1 - TypeScript helper utilities

## Configuration

**Environment:**
- Vite env vars with `VITE_` prefix (loaded from `.env`)
- Example: `.env.example` contains template
- Required vars:
  - `VITE_SUPABASE_URL` - Supabase project URL
  - `VITE_SUPABASE_ANON_KEY` - Supabase anonymous API key
  - `VITE_ADMIN_PASSWORD` - Admin panel authentication password

**Build:**
- `vite.config.js` - Main build configuration
  - React plugin enabled
  - Tailwind CSS Vite plugin enabled
  - PWA plugin with Workbox caching strategies
  - Service worker auto-update enabled

**Linting:**
- `eslint.config.js` - Flat config format (ESLint 9+)
  - Recommended rules enabled
  - React hooks compliance enforced
  - Browser globals configured
  - Rule: unused vars ignored if uppercase (constants/components)

## Platform Requirements

**Development:**
- Node.js 24.2.0 or compatible
- npm (or yarn/pnpm)
- Modern browser with ES2020 support
- Service Worker support (for PWA)
- LocalStorage support (for state persistence)
- IndexedDB support (for photo storage)
- Web Audio API support (for sound effects)

**Production:**
- Static hosting (CDN-compatible, no backend required)
- HTTPS required (for PWA service workers)
- Target: Modern browsers (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+)
- Mobile-first design: viewport constraints in `index.html` disable zoom

## Package Lock

- `package-lock.json` present and locked to exact versions
- Ensures reproducible installs across environments

---

*Stack analysis: 2026-04-05*
