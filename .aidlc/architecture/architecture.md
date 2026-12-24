# Architecture, Design Direction, and Performance Strategy

- **Artifact:** Architecture and Technical Design
- **Revision:** 1
- **Phase:** inception
- **Approval Status:** approved
- **Approved At:** 2026-12-24T10:22:18+05:30

## Context

Modernize PixelPrompt (`ai-image-generator`) from a single-page monolithic form + basic landing page into a modular, high-performance AI image generation studio while preserving the 5-layer prompt engine, UX guardrails, and Stability AI Express proxy.

## Existing architecture

- Flat page structure (`Landing.jsx`, `PromptPage.jsx`, `Login.jsx`, `Register.jsx`, unused `Test.jsx`, broken `CompleteProfile,jsx`) with no shared `components/`, `hooks/`, or `services/` layer.
- `PromptPage.jsx` mixes UI rendering, form state, validation, prompt construction, `fetch` networking, error handling (broken `setError`), and file downloading in 494 lines.
- Root `package.json` mixes Express server dependencies with Vite frontend dependencies.

## Proposed architecture

```text
src/
  components/
    layout/
      Navbar.jsx              # Shared minimal glassmorphic studio header
      AmbientBackdrop.jsx     # Static-coord GPU-composited ambient glow (zero render-time random)
    studio/
      PromptControls.jsx      # Product basics + visual direction segmented controls & presets
      AspectRatioSelector.jsx # Visual ratio cards (16:9, 4:3, 1:1) with dimension hints
      ValidationBanner.jsx    # Accessible inline errors & non-blocking UX Guard suggestions
      PromptInspector.jsx     # Collapsible 5-layer prompt viewer, char counter (x/2000), copy
      GenerationStage.jsx     # Active canvas: empty state, aspect-matched GSAP skeleton, result view, error state
      HistoryGallery.jsx      # Responsive generation history grid with lazy thumbs, Remix & Delete
      ImageLightbox.jsx       # Lazy-loaded accessible modal preview with metadata & download
  hooks/
    useGsapMotion.js          # gsap.context() + prefers-reduced-motion safe animation hook
    useImageGenerator.js      # Generation state machine (idle/loading/success/error), AbortController, retry
    useHistoryStore.js        # IndexedDB + Blob Object URL lifecycle management (fallback: memory)
  services/
    imageApi.js               # Normalized API_URL builder, safe JSON/error parsing, base64 -> Blob conversion
  utils/
    uxGuards.js               # Fixed style normalization + existing hardware/tone/sanitization guards
    promptLayers/             # Preserved 5-layer prompt architecture (cleaned unused vars/logs)
  pages/
    Landing.jsx               # Modern hero landing + GSAP choreographed entrance + visual showcase
    PromptPage.jsx            # Split-studio workspace orchestrating studio components
    Login.jsx                 # Responsive, accessible auth UI (using React Router Link)
    Register.jsx              # Responsive, accessible auth UI (cors import removed)
ai-image-proxy/
  server.js                   # Hardened Express 5 proxy + /api/health + 45s timeout + clean errors
```

## Modern UI/UX Design Direction

Inspired by **Midjourney, ChatGPT Images, Leonardo AI, and Ideogram**:

1. **Color & Surface Hierarchy**:
   - Canvas `#09090d`, elevated surface `#111118`, interactive surface `#181822`, hairlines `rgba(255, 255, 255, 0.08)`, focus/brand accents `#8b5cf6` (violet) to `#ec4899` (pink) reserved for primary CTAs, active tabs/pills, and focus halos rather than heavy purple borders on every input.
2. **Typography & Readability**:
   - `Inter` for clean UI labels and headings; `JetBrains Mono` (`tabular-nums`) for prompt layer inspection, pixel dimensions (`1536 × 640`), character counts (`1240 / 2000`), and generation elapsed time.
   - Preconnect `<link>` tags in `index.html` instead of render-blocking `@import` in `index.css`.
3. **Studio Workspace Layout**:
   - **Desktop (`lg+`)**: Sticky compact top header + 2-pane studio (`~400px` scrollable configuration rail on left, expansive centered Stage & History Gallery on right).
   - **Tablet / Mobile**: Stacked layout with collapsible prompt inspector, large touch targets (`>= 44px`), and responsive gallery grid (`1` col mobile -> `2–3` cols desktop).
4. **Purposeful GSAP Animation Plan**:
   - **Landing Entrance**: Staggered reveal (`y: 18 -> 0`, `opacity: 0 -> 1`, `0.55s`, `power3.out`) for pill, headline, description, CTA, and hero showcase card.
   - **Ambient Glow**: 2–3 large, statically positioned subtle gradient orbs animated on `transform` only (`force3D: true`)—replacing 10 `Math.random()` `blur(80px)` nodes.
   - **Generation Skeleton & Reveal**: Smooth shimmer/pulse scan during generation and crisp `opacity` + subtle `scale(0.985 -> 1)` reveal when the generated image loads.
   - **Gallery & Lightbox**: Subtle stagger on newly added cards (`0.25s`) and smooth backdrop/panel entrance on Lightbox open.
   - **Reduced Motion**: `gsap.matchMedia()` checks `(prefers-reduced-motion: reduce)` and skips continuous/entrance motion immediately.

## Components

| Component / Module | Responsibility | Dependencies |
|---|---|---|
| `services/imageApi.js` | URL normalization, `fetch` with `AbortSignal`, error extraction, base64-to-`Blob` conversion | Browser `fetch`, `atob` |
| `hooks/useHistoryStore.js` | Persist image blobs + metadata in `IndexedDB`, create/revoke `ObjectURL`s safely | `IndexedDB` (fallback: in-memory) |
| `hooks/useImageGenerator.js` | Manage `idle`/`loading`/`success`/`error`, cancel in-flight calls, track elapsed duration | `imageApi.js`, `promptLayers`, `uxGuards` |
| `hooks/useGsapMotion.js` | Safe `gsap.context()` lifecycle + reduced-motion guard | `gsap` |
| `studio/GenerationStage.jsx` | Display active image, aspect-matched loading skeleton, or recoverable error state | `useGsapMotion` |
| `studio/HistoryGallery.jsx` | Render thumbnail grid with Remix, Download, Lightbox, and Delete actions | `HistoryGallery` items |
| `studio/ImageLightbox.jsx` | Accessible modal viewer (`Escape`, focus return, full metadata, download) | Lazy-loaded via `React.lazy` |

## Technology decisions

- **Keep React 19 + Vite 6 + Tailwind CSS v4 + GSAP 3.13**: Already installed and fast; avoid adding heavy component libraries (MUI/Chakra) or extra animation libs (Framer Motion) that inflate bundle size.
- **Native SVG Icons**: Replace external `icons8.com` PNG and uninstalled `lucide-react` dependency with crisp inline SVG icon components (zero extra bundle/network overhead).
- **Client-side Blob + IndexedDB Storage** *(pending confirmation in `inception-questions.md`)*: Prevents `localStorage` 5 MB quota crashes when storing multiple 1–2 MB generated PNGs.
- **Vitest + React Testing Library + `node --test`** *(pending confirmation in `inception-questions.md`)*: Fast unit/integration verification with mocked `fetch`.

## API design

- `POST /api/generate-image` (Preserved):
  - Request: `{ prompt: string, aspectRatio: "1:1" | "16:9" | "4:3" }`
  - Validation: Non-empty string; smart sentence/word truncation to 2000 chars.
  - Upstream: Stability AI SDXL v1 (`1024x1024`, `1536x640`, `1344x768`) with `45000ms` timeout.
  - Success (`200`): `{ image: "<base64>" }`
  - Error (`4xx`/`5xx`/`504`): `{ error: "<human-readable message>", code?: string, details?: string }` (never leaks API key).
- `GET /api/health` (Added):
  - Returns `{ status: "ok", configured: boolean }` so frontend or developer can verify proxy availability without exposing `STABILITY_API_KEY`.

## Integration design

- `VITE_API_URL` normalized via helper (`http://localhost:5000` default fallback if unset in dev, trailing slash normalized so `${base}/api/generate-image` is always valid).
- Vite dev server proxy option (`/api` -> `http://localhost:5000`) documented or supported cleanly when `VITE_API_URL` is empty.

## Security

- Remove `src/firebase.js` (or ensure zero `process.env` references and zero hardcoded keys).
- Never log or return `STABILITY_API_KEY` or raw `.env` values.
- Add `express.json({ limit: '100kb' })` and configurable `CORS_ORIGIN` (default `*` for local dev compatibility) in `ai-image-proxy/server.js`.
- Remove unused `cors`, `express`, `node-fetch` from frontend `package.json` to eliminate server dependencies from client tree.

## Error handling

- Replace crashing `setError` in `PromptPage.jsx` with structured `{ message, code, retryable }` state in `useImageGenerator`.
- Handle `AbortError` silently/cleanly when user cancels or starts a new generation.
- Handle offline / unreachable proxy (`TypeError: Failed to fetch`) with actionable message ("Cannot reach image proxy server. Check that ai-image-proxy is running.").
- Handle non-JSON HTTP responses safely via `res.text()` fallback before `JSON.parse`.

## Performance and scalability

- **Baseline**: Single `322.44 kB` (`107.79 kB` gzip) JS chunk; `32.89 kB` (`6.37 kB` gzip) CSS; render-time `Math.random()` bubbles; uncleaned GSAP tweens; raw base64 strings in state.
- **Optimization targets & mechanisms**:
  1. **Route & Modal Code Splitting**: `React.lazy` for `PromptPage`, `Login`, `Register`, and `ImageLightbox`, plus Vite `manualChunks` (`react-vendor`, `gsap-vendor`) so initial `/` Landing payload drops substantially.
  2. **Zero Render-Time Randomness & Isolated Re-renders**: Static backdrop coordinates; `React.memo` on `HistoryGallery`, `AmbientBackdrop`, and `PromptInspector`; `useMemo` on prompt building and validation.
  3. **Blob Object URL Memory Management**: Convert base64 to `Blob` once per generated image; revoke `ObjectURL`s on delete/clear/unmount.
  4. **Font Loading**: Move Google Fonts to `<link rel="preconnect">` + non-blocking stylesheet in `index.html`.
  5. **Evidence Plan**: Measure and compare `vite build` chunk sizes (raw + gzip), ESLint results, test execution, and Vite preview load/render timings before and after changes.

## Rejected alternatives

- Installing `framer-motion` alongside GSAP (redundant animation runtime, larger bundle).
- Storing base64 images in `localStorage` (5 MB limit causes `QuotaExceededError` after 2–3 images).
- Using `lucide-react` or heavyweight UI kits (`antd`, `mui`) when 10–12 lightweight inline SVGs + Tailwind v4 give smaller bundles and sharper custom design.

## Approval

- Architecture approved: APPROVED (2026-12-24T10:22:18+05:30)
