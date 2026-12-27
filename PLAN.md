# PageProbe plan

## Goal and users

Help a site owner or developer spot basic SEO and link issues on one page by entering its URL. Version 1 needs no account, database, or paid API.

## Architecture

- `app/page.tsx`: responsive form, status states, and results.
- `app/api/analyze/route.ts`: validate the request, fetch and parse the target, check links, and return JSON. Use the App Router Route Handler convention documented in the installed Next.js docs. Keep this route on the Node.js runtime because it needs DNS validation and Cheerio.
- `lib/safe-fetch.ts`: the single outbound HTTP boundary. Enforce the security rules in [AGENTS.md](AGENTS.md).
- `lib/analyze-page.ts`: extract metadata and run bounded link checks using `safeFetch`.
- `lib/types.ts`: shared API types.
- `app/globals.css` and `app/layout.tsx`: global styles and PageProbe metadata.

These are target files, not files that currently exist. Existing files and installed packages are listed in [README.md](README.md).

## Data flow

1. The form submits `{ url }` as JSON to `POST /api/analyze`.
2. The route validates and normalizes the URL. Invalid input returns a stable error response.
3. `safeFetch` requests the page. It checks scheme, hostname and resolved IP addresses, follows only validated redirects, enforces timeout and body limits, and returns the final response.
4. Cheerio parses the bounded HTML. Extract title, description, H1s, and image alt status. Resolve and deduplicate up to 50 page links.
5. Check those links through `safeFetch`, with at most 5 checks in flight. A failed link request returns `status: null` plus a safe reason.
6. Return a successful result with the page's final URL and findings. Render it in the results UI.

## API contract

Request: `POST /api/analyze`, `Content-Type: application/json`.

```ts
export type AnalyzeRequest = { url: string };

export type BrokenLink = {
  url: string;
  status: number | null;
  reason?: "timeout" | "network_error" | "response_too_large";
};

export type AnalyzeResult = {
  requestedUrl: string;
  finalUrl: string;
  title: { text: string | null; length: number };
  description: { text: string | null; length: number };
  h1: { count: number; texts: string[] };
  imagesWithoutAlt: { count: number; sources: string[] };
  links: {
    checked: number;
    skipped: number;
    broken: BrokenLink[];
  };
};

export type AnalyzeErrorCode =
  | "INVALID_REQUEST"
  | "INVALID_URL"
  | "UNSAFE_URL"
  | "FETCH_TIMEOUT"
  | "FETCH_FAILED"
  | "PAGE_TOO_LARGE"
  | "UNSUPPORTED_CONTENT_TYPE"
  | "UPSTREAM_HTTP_ERROR"
  | "INTERNAL_ERROR";

export type AnalyzeResponse =
  | { ok: true; data: AnalyzeResult }
  | {
      ok: false;
      error: { code: AnalyzeErrorCode; message: string };
    };
```

Lengths count Unicode code points after trimming text (`Array.from(text).length`). Missing title or description has `text: null` and length `0`. `checked` counts link requests that completed with an HTTP response; `broken` contains HTTP status 400 or higher and failed requests (`status: null`). `skipped` counts eligible unique links beyond the 50-link cap. Redirects are followed only after validation and the final HTTP status is reported. Page fetch failures use an error response, not a partial result.

## UI states

- **Empty:** URL field and submit button; no findings displayed.
- **Loading:** disable repeat submission, show progress text, retain the entered URL.
- **Error:** show the API's safe message beside the form; allow retry and preserve input.
- **Result:** show target URL, metadata and lengths, H1 list/count, images without alt, broken links/status, and checked/skipped counts. Empty finding groups show a clear “none found” message.

## Build phases

1. Confirm the existing app and establish shared types and API error handling.
2. Implement and review `safeFetch` protections.
3. Implement HTML extraction and bounded link checks.
4. Add and manually verify the API route.
5. Build the responsive form and all UI states.
6. Run lint, build, and the checks in [TASKS.md](TASKS.md).

## Risks

- SSRF: DNS answers and every redirect can point to private networks. Validate resolved addresses and ensure the connection cannot resolve to a different, unchecked address.
- Link checks can be slow or blocked. Enforce the timeout and concurrency cap; report per-link failures without hiding other results.
- Some servers reject automated requests or return misleading statuses. Present the observed result, not a claim of universal availability.
- Compressed responses can exceed limits after decompression. Enforce the body limit on bytes actually read.
- An HTML page can be large or malformed. Enforce the size cap and handle parse failures with a safe API error.

## Future Options

| Idea | Value | Effort | Priority |
| --- | --- | --- | --- |
| Export a report as JSON | Lets users save or share findings | Low | P2 |
| Check canonical and robots directives | Adds common SEO signals | Low | P2 |
| Crawl a small set of same-site pages | Finds site-wide patterns | High | P3 |
| Save analysis history | Makes repeat checks easier | High; needs storage and privacy decisions | P3 |
