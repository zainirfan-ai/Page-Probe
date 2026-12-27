# Build tasks

Follow this order. The exact API fields and edge cases are in [PLAN.md](PLAN.md) and [SPEC.md](SPEC.md).

## 1. Add shared types and API error envelope

- [x] **Files:** create `lib/types.ts`; create `lib/api-errors.ts`.
- **Steps:** add the request, result, broken-link, error-code, and response types from PLAN.md. Add a small helper that maps internal failures to the stable safe error envelope.
- **Done when:** types match PLAN.md and client-facing errors contain no raw exception details.
- **Test:** `npx tsc --noEmit` and `npm run lint`.

## 2. Build the safe fetch boundary

- [ ] **Files:** create `lib/safe-fetch.ts`.
- **Steps:** implement the single outbound request helper, URL scheme and credential checks, DNS/IP validation, connection pinning to validated public addresses, redirect-by-redirect validation, 8 second total timeout, 1 MiB byte limit, and 5 redirect limit. Keep host and TLS checks correct when pinning an address.
- **Done when:** every outbound request can use this helper and unsafe targets cannot be reached through direct or redirected URLs.
- **Test:** add focused automated cases for public vs private IPv4/IPv6, localhost, redirect-to-private, redirect cap, timeout, and body limit; run `npm run lint` and `npm run build`.

## 3. Extract page findings and check links

- [ ] **Files:** create `lib/analyze-page.ts`.
- **Steps:** use Cheerio to extract title, description, H1s, and images without an alt attribute. Resolve, normalize, and deduplicate HTTP(S) links; cap at 50 and check with concurrency 5 through `safeFetch`.
- **Done when:** extraction and link results follow SPEC.md, including per-link safe failure reasons.
- **Test:** add fixture-based cases for missing/empty metadata, multiple H1s, empty alt, relative URLs, duplicates, cap, concurrency, and link status outcomes; run `npm run lint` and `npm run build`.

## 4. Add the analysis Route Handler

- [ ] **Files:** create `app/api/analyze/route.ts`.
- **Steps:** accept JSON POST only, validate input, call page analysis, and return the PLAN.md envelope. Use the installed Next.js Route Handler guidance and a Node.js runtime compatible with the project's `cacheComponents` setting.
- **Done when:** valid public page input returns the typed result; invalid input and upstream failures map to stable errors.
- **Test:** exercise valid input, invalid JSON, invalid URL, unsafe URL, upstream error, timeout, and unsupported content type; run `npm run lint` and `npm run build`.

## 5. Replace the starter screen with the PageProbe UI

- [ ] **Files:** update `app/page.tsx`, `app/globals.css`, and `app/layout.tsx`.
- **Steps:** implement the responsive form and empty, loading, error, and result states from PLAN.md. Use the typed API contract and keep fetch initiated by the UI pointed only at the local API route.
- **Done when:** each state and every result field is visible and usable on narrow and wide screens; the page metadata names PageProbe.
- **Test:** manually verify keyboard submission, loading lock, error retry with preserved input, no-findings result, and populated findings at desktop and mobile widths; run `npm run lint` and `npm run build`.

## 6. Final acceptance

- [ ] **Files:** any implementation files needed to close findings from the checks above.
- **Steps:** review the security requirements in AGENTS.md and SPEC.md against all network paths; resolve all lint, type, and build issues.
- **Done when:** Version 1 matches SPEC.md, has no direct outbound request outside `safeFetch`, and passes lint and build.
- **Test:** `npm run lint` and `npm run build`; repeat the security and UI checks from Tasks 2–5.
