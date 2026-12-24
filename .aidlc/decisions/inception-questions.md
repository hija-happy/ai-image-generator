# Inception Technical Decisions

Please review the 3 technical decisions below. You can reply with letter choices (e.g. `1: A, 2: A, 3: A`) or respond `APPROVED` directly to accept all recommendations alongside the Inception documents.

**Question 1: How should generated image history be persisted in the browser?**

A. `IndexedDB` with `Blob` Object URLs (and automatic in-memory fallback) — Supports 20+ high-res PNGs without hitting `localStorage`'s 5 MB quota and keeps DOM memory lean.
B. `localStorage` with capped history (e.g., max 2–3 images) — Simpler API, but 1–2 MB base64 PNGs quickly trigger `QuotaExceededError`.
C. Session-only in-memory state — Zero storage code, but refreshing the page loses all generated images.
X. I want to provide my own answer or approach.

Recommendation: **A** — `IndexedDB` + `Blob` URLs avoids quota failures and improves memory/render performance while falling back cleanly to memory if storage is blocked.

**Decision recorded:** `A` (accepted via `APPROVED` at `2026-12-24T10:22:18+05:30`).

--- A

**Question 2: How should we handle the legacy/unused files (`CompleteProfile,jsx`, `Test.jsx`, `src/firebase.js`) and misplaced dependencies (`firebase`, `express`, `cors`, `node-fetch` in root `package.json`)?**

A. Remove misplaced server deps (`express`, `cors`, `node-fetch`) and unused `firebase` from root `package.json`, remove dead `Test.jsx`, `src/firebase.js`, and malformed `CompleteProfile,jsx`, and modernize `/login` and `/register` as responsive, clean UI pages.
B. Keep `firebase` and fix `CompleteProfile.jsx` (renaming comma to dot and routing `/complete-profile`) as a static UI page alongside `/login` and `/register`, while still removing `express`/`cors`/`node-fetch` from root `package.json` and removing `Test.jsx`.
C. Remove `/login`, `/register`, `CompleteProfile,jsx`, `Test.jsx`, and `firebase.js` completely so the app focuses strictly on `/` (Landing) and `/prompt` (Studio).
X. I want to provide my own answer or approach.

Recommendation: **A** — Preserves the existing `/login` and `/register` routes in `App.jsx` while removing broken/unused code and misplaced backend dependencies from the frontend bundle.

**Decision recorded:** `A` (accepted via `APPROVED` at `2026-12-24T10:22:18+05:30`).

--- A

**Question 3: Which automated testing stack should we set up for verification?**

A. `Vitest` + `@testing-library/react` + `jsdom` (frontend) and `node --test` (backend `ai-image-proxy`) — Fast, lightweight, zero runtime bundle impact, and runs offline using mocked `fetch`.
B. `Vitest` + `@testing-library/react` + Playwright E2E — Adds full browser E2E automation, at the cost of downloading large Chromium binaries and slower setup.
C. `node --test` only for pure JS utilities/proxy (no React component tests) — Minimal setup, but leaves UI states, error banners, and gallery interactions untested.
X. I want to provide my own answer or approach.

Recommendation: **A** — Gives strong coverage across prompt layers, UX guards, API error handling, React studio components, and Express proxy endpoints with fast execution.

**Decision recorded:** `A` (accepted via `APPROVED` at `2026-12-24T10:22:18+05:30`). 

A
