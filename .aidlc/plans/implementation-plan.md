# Implementation Plan

- **Artifact:** Implementation Plan
- **Revision:** 1
- **Phase:** inception
- **Approval Status:** approved
- **Approved At:** 2026-12-24T10:22:18+05:30

## Implementation units

| Unit | Objective | Dependencies | Files | Test scope | Completion criteria |
|---|---|---|---|---|---|
| **Unit 1: Dependency Hygiene, Test Setup & Proxy Hardening** | Remove misplaced server deps from root `package.json`, configure Vitest + RTL + ESLint for both frontend and proxy, clean & harden `ai-image-proxy/server.js` (`/api/health`, timeouts, truncation, structured errors). | Approved Inception baseline | `package.json`, `eslint.config.js`, `ai-image-proxy/package.json`, `ai-image-proxy/server.js`, `ai-image-proxy/server.test.js` | Proxy unit tests (`node --test`), `npm run lint` on proxy | Proxy tests pass; root `package.json` clean; `GET /api/health` and `POST /api/generate-image` verified with mocked fetch. |
| **Unit 2: Core Services, Hooks, UX Guards & Prompt Engine** | Fix `uxGuards.js` style normalization, clean `promptLayers`, create `services/imageApi.js` (URL normalization, error parsing, Blob conversion), `hooks/useImageGenerator.js`, `hooks/useHistoryStore.js`, `hooks/useGsapMotion.js`. | Unit 1 | `src/utils/uxGuards.js`, `src/utils/promptLayers/*`, `src/services/imageApi.js`, `src/hooks/*`, unit test files | Vitest unit tests for guards, prompt layers, API service, and generator hook | All unit tests pass; zero runtime `ReferenceError` on error paths; Blob URLs created and revoked cleanly. |
| **Unit 3: Design System, Code Splitting & Shared Layout** | Upgrade `index.html` (font preconnect, metadata), `src/index.css` (studio theme tokens, typo fixes, focus/reduced-motion utilities), `src/App.jsx` (`React.lazy` routes, clean imports), `Navbar.jsx`, `AmbientBackdrop.jsx`, `vite.config.js` (`manualChunks`). | Unit 1 | `index.html`, `src/index.css`, `src/App.jsx`, `vite.config.js`, `src/components/layout/*` | `npm run build`, `npm run lint`, chunk size check | Build succeeds with split route/vendor chunks; zero render-time `Math.random()` bubbles. |
| **Unit 4: Studio UI/UX & GSAP Motion (`PromptPage` + Studio Components)** | Build modern split-studio workspace (`PromptControls`, `AspectRatioSelector`, `ValidationBanner`, `PromptInspector`, `GenerationStage`, `HistoryGallery`, lazy `ImageLightbox`) with purposeful GPU-only GSAP transitions and full accessibility. | Unit 2, Unit 3 | `src/pages/PromptPage.jsx`, `src/components/studio/*`, studio component tests | Vitest + RTL component tests covering validation, generation lifecycle, cancel/retry, gallery remix/delete, lightbox, download | All studio component tests pass; keyboard/ARIA checks verified; smooth GSAP transitions with reduced-motion fallback. |
| **Unit 5: Landing & Auth UI Modernization + Dead Code Cleanup** | Redesign `Landing.jsx` with responsive layout, showcase card, and GSAP choreography; modernize `Login.jsx` & `Register.jsx` (remove `cors` import, responsive layout, `<Link>`); remove broken/dead `Test.jsx`, `firebase.js`, `CompleteProfile,jsx` (per decision). | Unit 3 | `src/pages/Landing.jsx`, `src/pages/Login.jsx`, `src/pages/Register.jsx`, cleanup of dead files | Vitest smoke render tests, `npm run lint`, `npm run build` | All routes render cleanly across viewports; `npm run lint` passes with 0 errors and 0 warnings. |
| **Unit 6: Performance Benchmarking, E2E Smoke Check & Operational Review** | Measure final `vite build` chunks vs baseline, verify live UI rendering/interactions in headless browser or preview server, check accessibility & memory cleanup, and prepare final comparison & OR document. | Units 1–5 | `.aidlc/reviews/operational-review.md` (after user approval) | Full `npm test`, proxy tests, `npm run lint`, `npm run build`, measured performance comparison | All checks pass after final edit; before/after metrics documented accurately. |

## Risks

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| `IndexedDB` unavailable in restricted browser contexts | Low | Medium | `useHistoryStore` falls back gracefully to in-memory history array without crashing. |
| `VITE_API_URL` missing or formatted without trailing slash in user `.env` | High | High | `imageApi.js` normalizes slashes and falls back to `http://localhost:5000` (or `/api` proxy) safely. |
| GSAP animation leaks on fast route switching | Medium | Medium | Wrap all animations in `gsap.context()` inside `useGsapMotion` with guaranteed `ctx.revert()` cleanup. |
| Breaking existing Stability API proxy behavior | Low | High | Preserve `POST /api/generate-image` payload/response contract and validate with mocked unit tests. |

## Approval

- Plan approved: APPROVED
- Evidence: User replied `APPROVED` at 2026-12-24T10:22:18+05:30
