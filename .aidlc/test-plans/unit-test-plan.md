# Unit-Test Plan

- **Artifact:** Unit-Test Strategy
- **Revision:** 1
- **Phase:** inception
- **Approval Status:** approved
- **Approved At:** 2026-12-24T10:22:18+05:30

## Existing framework

- Frontend: None (no test runner or test files currently exist).
- Backend (`ai-image-proxy`): `"test"` script is a placeholder (`echo "Error: no test specified" && exit 1`).

## Proposed test tooling

- **Frontend**: `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom` (devDependencies only; zero production bundle impact).
- **Backend (`ai-image-proxy`)**: Node.js built-in `node --test` (zero external test dependencies).

## Critical business logic & Unit scope

| Behavior | Test type | Expected evidence |
|---|---|---|
| `uxGuards.js` (`isHardwareProduct`, `isToneRecommended`, `normalizeBackground`, `sanitizeProductName`, `validateInputs`) | Unit (Vitest) | All guard branches, case-insensitivity, and updated style normalization rules pass |
| `promptLayers` (`buildPrompt`, `productContextLayer`, `visualDirectionLayer`, `negativePromptLayer`, `compositionLayer`, `systemStyleLayer`) | Unit (Vitest) | 5-layer assembly, hardware sanitization, emergency fallback, and character counts verified |
| `services/imageApi.js` (URL normalization, error extraction for `{ error }`, Stability errors, non-JSON responses, `AbortError`, base64-to-Blob conversion) | Unit (Vitest, mocked `fetch`) | Valid URL joining with/without trailing slash; recoverable error objects returned without throwing |
| `hooks/useImageGenerator.js` & `PromptPage` interactions (validation blocking, loading skeleton, error banner + Retry, cancel abort, download trigger, gallery add/remix/delete) | Component/Hook (Vitest + RTL) | DOM assertions for accessible errors, warnings, loading state, gallery history, and lightbox `Escape` close |
| `ai-image-proxy/server.js` (validation of missing/empty prompt, 2000-char sentence/word truncation, aspectRatio mapping, upstream error forwarding, `/api/health`) | Integration/Unit (`node --test`, mocked `fetch`) | HTTP status codes (`200`, `400`, `502`/`504`) and JSON shapes verified without calling live Stability API |

## Commands

```text
# Frontend unit & component tests
npm test

# Backend proxy tests
npm --prefix ai-image-proxy test

# Lint & production build
npm run lint
npm run build
```

## Limitations

- Live Stability AI image generation requires a valid `STABILITY_API_KEY` and network access; automated tests will mock `fetch` so tests run deterministically offline without consuming API credits.
- Browser visual verification will be run against the local Vite preview / dev server once implementation units complete.

## Unit-test execution status

- Status: `not_started` (pending Inception approval).
