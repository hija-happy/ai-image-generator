# Problem Statement and Modernization Proposal

- **Artifact:** Problem Statement and Initial Solution Proposal
- **Revision:** 1
- **Phase:** ideation
- **Approval Status:** approved
- **Approved At:** 2026-12-24T10:22:18+05:30

## Problem

The existing `ai-image-generator` (PixelPrompt) application has functional runtime bugs (including a crashing error handler in `PromptPage.jsx` calling undefined `setError`, fragile `VITE_API_URL` concatenation, dead UX guard rules, and 14 ESLint errors), an outdated form-heavy UI lacking a modern AI studio workflow (no generation gallery/history, no lightbox preview, no prompt inspection/remixing, poor mobile responsiveness), unoptimized rendering and bundling (render-time `Math.random()` blur layers, unsplit `322.44 kB` JS bundle, misplaced server dependencies in root `package.json`, no GSAP cleanup or reduced-motion support), and zero automated tests.

## Intended outcome

Transform the application into a fast, reliable, accessible, studio-grade AI hero visual generator inspired by Midjourney, ChatGPT Images, Leonardo AI, and Ideogram—preserving its 5-layer prompt architecture, UX guardrails, and Stability AI proxy integration while delivering measurable bundle/render/network improvements, full test coverage of critical logic, and smooth, purposeful GSAP motion.

## Facts

- Baseline `npm run lint` fails with 14 errors and 1 warning.
- Baseline `npm run build` outputs a single `322.44 kB` (`107.79 kB` gzip) JS chunk.
- `PromptPage.jsx` crashes on API failure (`setError` is undefined) and discards the active image whenever a new generation starts.
- `ai-image-proxy/server.js` proxies to Stability AI SDXL v1 (`1024x1024`, `1536x640`, `1344x768`) without request timeout or `/api/health`.

## Assumptions

- Stability AI SDXL v1 via `ai-image-proxy` remains the active image generation backend.
- Users generate hero visuals on `/prompt` without mandatory authentication.
- Local generation history is stored client-side (no server database required).

## Constraints

- Preserve existing backend API contract (`POST /api/generate-image`) and prompt-layer domain model.
- Do not expose `.env` secrets or commit API keys.
- Avoid unnecessary heavy dependencies or backend architectural complexity.

## Risks

- Large base64 PNG responses (~1–2 MB each) can exhaust `localStorage` quota (5 MB) or bloat DOM memory if stored as raw data URLs.
- Overusing GSAP animations on blurred elements or layout properties (`top`/`left`) degrades mobile frame rates.
- Removing or altering auth routes without checking user expectations could break expected navigation paths.

## Alternatives

| Option | Benefits | Costs | Risks | Rationale |
|---|---|---|---|---|
| A. Full rewrite with external UI library + backend DB | Rich out-of-the-box widgets | High complexity, breaks conventions, adds bundle weight | Over-engineering, regression risk | Violates minimal complexity & existing Tailwind/GSAP stack |
| B. Incremental modular modernization on existing stack (React 19 + Tailwind v4 + GSAP + Vite) | Preserves prompt layers & backend; zero bloated UI deps; clean code splitting & component library | Requires disciplined custom component & GSAP hook engineering | Minimal; well-scoped per unit | **Recommended**: maximizes performance, visual polish, and maintainability |

## Recommended direction

Adopt **Option B**: refactor the frontend into clean, reusable studio components with a refined dark design system, GPU-only GSAP motion with `gsap.context()` + `prefers-reduced-motion`, `Blob` Object URL + `IndexedDB` generation gallery, route-based code splitting, hardened `ai-image-proxy` error/timeout handling, and automated Vitest + Node tests.
