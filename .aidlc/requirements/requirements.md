# Requirements Baseline

- **Artifact:** Requirements Specification
- **Revision:** 1
- **Phase:** inception
- **Approval Status:** approved
- **Approved At:** 2026-12-24T10:22:18+05:30

## Functional requirements

| ID | Requirement | Acceptance criterion |
|---|---|---|
| FR-1 | **Studio Prompt Workspace**: Preserve and modernize the 2-step / 7-field hero visual configurator (`productName`, `productCategory`, `industry`, `tone`, `visualStyle`, `background`, `aspectRatio`) with intuitive modern controls (segmented aspect ratio cards, clean selectors, quick presets/examples). | All 7 fields map cleanly to `buildPrompt()` and produce valid prompts; quick-fill preset chips populate inputs without errors. |
| FR-2 | **Prompt Preview & Copy**: Provide a collapsible/toggleable live Prompt Inspector showing the assembled 5-layer prompt, character count (against the 2000-char Stability limit), and one-click copy. | Updating any field updates the preview and character count; copy button copies exact prompt and shows feedback. |
| FR-3 | **UX Guardrails Alignment & Validation**: Fix `uxGuards.js` so `normalizeBackground` matches actual `visualStyle` options, keep hardware-name error blocking and industry-tone warnings, and provide inline + summary validation without blocking valid flows. | Hardware product names in SaaS/AI Product block generation with clear inline error; mismatched tones display non-blocking suggestion chips; background normalization applies to matching styles. |
| FR-4 | **Resilient Image Generation & Cancellation**: Fix `API_URL` normalization (trailing slash / proxy fallback), fix `setError` crash, parse both `{ error }` and Stability `{ message, errors }` errors safely, handle timeouts/network drops, and allow cancelling an in-flight generation (`AbortController`). | Simulated 4xx/5xx/network/abort responses display a clear recoverable error banner with Retry action and never throw uncaught exceptions. |
| FR-5 | **Modern Loading & Progress Experience**: Replace static spinner with a structured aspect-ratio-matched generation skeleton, staged status feedback ("Validating prompt", "Synthesizing visual", "Finalizing image"), and smooth GSAP reveal on completion. | Skeleton matches selected aspect ratio (`16:9`, `4:3`, `1:1`); status text updates during request lifecycle; cancellation resets cleanly. |
| FR-6 | **Image Gallery, History & Remixing**: Maintain a persistent local history of generated images with prompt metadata, timestamp, aspect ratio, filter/search or clear, "Remix / Load Settings" into the studio form, and single/all delete. | Generating multiple images retains prior outputs in history; clicking Remix restores the image's exact form settings; deleting removes item and revokes memory URLs. |
| FR-7 | **Lightbox Preview & Reliable Download**: Clicking an image opens an accessible fullscreen/modal preview (zoom/fit, prompt metadata, Esc/backdrop close) and reliable PNG download using clean filenames and `Blob` URLs. | Modal opens/closes via click and `Escape`, traps focus/restores focus, and Download saves a valid `.png` file. |
| FR-8 | **Modernized Landing, Navigation & Auth UI**: Redesign `Landing.jsx` with responsive typography, showcase preview, GSAP entrance choreography, and clean navigation to `/prompt`; modernize `Login.jsx` and `Register.jsx` as responsive, accessible routes using React Router `<Link>` (removing broken `cors` import and `Test.jsx` dead import). | `/`, `/prompt`, `/login`, `/register` render cleanly at `375px`, `768px`, and `1440px` with zero horizontal overflow and zero console errors. |
| FR-9 | **Backend Proxy Hardening**: Clean `ai-image-proxy/server.js` (remove dead commented code, add `GET /api/health`, configurable `PORT`/`CORS_ORIGIN`, `45s` upstream `AbortSignal.timeout`, structured error responses, startup check for `STABILITY_API_KEY`). | `POST /api/generate-image` preserves `{ prompt, aspectRatio }` -> `{ image }` contract; `GET /api/health` returns `200 OK`; missing prompt or upstream errors return structured JSON. |

## Non-functional requirements

| ID | Requirement | Acceptance criterion |
|---|---|---|
| NFR-1 | **Bundle & Load Performance**: Code-split routes (`React.lazy` + `Suspense`) and vendor chunks; remove misplaced server dependencies (`express`, `cors`, `node-fetch`) from frontend `package.json`. | Main entry chunk is smaller than baseline (`322.44 kB` / `107.79 kB` gzip), Landing route loads without Studio/Auth chunks, and `npm run build` succeeds cleanly. |
| NFR-2 | **Render & Memory Performance**: Eliminate render-time `Math.random()` calculations, isolate form/gallery state re-renders, convert base64 images to `Blob` Object URLs with cleanup (`URL.revokeObjectURL`), and lazy-load gallery thumbnails. | Typing in `Product Name` does not regenerate background styles or re-render gallery items; deleting/unmounting revokes Object URLs. |
| NFR-3 | **Animation Performance & Accessibility**: GSAP animations must animate compositor-only properties (`transform`, `opacity`), use `gsap.context()` cleanup, and respect `prefers-reduced-motion: reduce`. | Zero GSAP warnings/leaks on route unmount; reduced-motion users get instant/non-motion transitions. |
| NFR-4 | **Accessibility (WCAG 2.1 AA)**: Associate all form labels (`htmlFor`/`id`), provide visible focus rings, keyboard navigation (`Escape` on modals), `aria-live="polite"`/`role="alert"` status announcements, and >= 4.5:1 text contrast. | Keyboard-only navigation can complete form entry, generation trigger, gallery inspection, lightbox close, and download. |
| NFR-5 | **Code Quality & Zero Lint Errors**: Pass ESLint (`npm run lint`) with zero errors and zero warnings across both `src/` and `ai-image-proxy/`. | `npm run lint` exits with code `0` and `0` problems. |
| NFR-6 | **Security & Privacy**: Never expose `.env` values or `STABILITY_API_KEY` in frontend code, logs, or responses; sanitize user-facing error messages. | Secret scan / code inspection confirms zero secrets in `src/` or client responses. |

## Stories and use cases

1. **First-time Visitor -> Studio**: Lands on `/`, immediately sees crisp value proposition and visual preview, clicks "Open Studio" -> `/prompt` loads smoothly.
2. **Creator Generating & Iterating**: Enters product name, selects category/industry/tone/style/background/aspect ratio, sees real-time suggestions and prompt character budget, generates image, views staged skeleton, inspects result in lightbox, downloads PNG, adjusts tone, generates a second variation, and compares both in the History Gallery.
3. **Resilient Failure Recovery**: Backend is offline or Stability returns 429/400 -> user sees a clear non-crashing error alert with a Retry action and preserved form inputs.

## Scope

- Frontend `src/` pages, components, hooks, services, styles, and `package.json` dependency hygiene.
- Backend `ai-image-proxy/server.js` validation, timeouts, health endpoint, and tests.
- Automated unit/component/proxy test suite and before/after build & performance measurements.

## Out of scope

- Building full server-side user authentication, user accounts, or paid credit billing.
- Switching image generation providers away from Stability AI.
- Adding operations/CI/CD/deployment automation scripts.

## Dependencies and constraints

- Requires Node.js 18+ (for native `fetch` and `AbortSignal.timeout`).
- External Stability AI generation requires valid `STABILITY_API_KEY` in `ai-image-proxy/.env` (tests will mock `fetch` to avoid API spend).

## Validation

- Requirements approved: APPROVED
- Approval evidence: User replied `APPROVED` at 2026-12-24T10:22:18+05:30
