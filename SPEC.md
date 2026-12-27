# PageProbe Version 1 specification

## Shared request and security behavior

Accept only a JSON object with one string field, `url`. Require an absolute URL with `http:` or `https:`. Reject embedded username/password, invalid syntax, and unsafe destinations. Do not silently add a scheme. Return the API shapes and error codes in [PLAN.md](PLAN.md).

All outgoing requests go through one `safeFetch` helper. It must allow only HTTP and HTTPS, reject localhost and private, loopback, link-local, reserved, or non-public IPv4 and IPv6 addresses, resolve and validate every address before connecting, prevent DNS rebinding by connecting only to a validated address, and repeat validation for every redirect. Use an 8 second total timeout per call, a 1 MiB response body limit, and at most 5 redirects. Cancel the body when the byte limit is exceeded. No code may make direct outbound requests.

For page links, inspect at most 50 unique eligible HTTP(S) URLs and run no more than 5 link checks at once. Resolve relative links against the final page URL. Skip fragment-only links, `mailto:`, `tel:`, `javascript:`, `data:`, malformed URLs, and unsafe URLs. `skipped` counts eligible unique HTTP(S) URLs omitted because they exceed the 50-link cap; unsupported and unsafe links are ignored and do not count. Check links with GET so status results do not depend on HEAD support. Apply all `safeFetch` limits to every check.

## URL form and API

- **Input:** one URL string, submitted as JSON to `POST /api/analyze`.
- **Output:** one `AnalyzeResponse` as defined in [PLAN.md](PLAN.md), with `ok: true` and findings or `ok: false` and a stable error.
- **Edge cases:** empty string, whitespace, malformed URL, relative URL, non-HTTP scheme, credentials, or unsafe resolved address.
- **Errors:** invalid JSON or wrong shape returns `INVALID_REQUEST`; malformed, relative, or unsupported URL returns `INVALID_URL`; blocked destinations return `UNSAFE_URL`.
- **Acceptance:** valid absolute public HTTP(S) URL reaches analysis; invalid and unsafe values produce the specified error envelope; response never includes stack traces, raw network errors, or internal addresses.

## Page fetch

- **Input:** validated normalized URL.
- **Output:** final URL and HTML for parsing.
- **Edge cases:** redirects to unsafe addresses, too many redirects, timeout, network failure, oversized body, non-HTML response, HTTP error status, missing content type, and malformed HTML.
- **Errors:** timeout becomes `FETCH_TIMEOUT`; blocked redirect becomes `UNSAFE_URL`; oversized body becomes `PAGE_TOO_LARGE`; non-HTML response becomes `UNSUPPORTED_CONTENT_TYPE`; other fetch failures become `FETCH_FAILED`; page response status 400 or higher becomes `UPSTREAM_HTTP_ERROR`.
- **Acceptance:** each redirect is revalidated; no more than 5 redirects and 1 MiB are accepted; timeout is 8 seconds total; parse the HTML media type (including parameters); handle malformed HTML without crashing.

## Title and meta description

- **Input:** fetched HTML.
- **Output:** trimmed text or `null`, plus character count. Count Unicode code points after trimming.
- **Edge cases:** missing element, empty text, nested markup, whitespace, and entities.
- **Errors:** extraction must not create a request error when a field is absent.
- **Acceptance:** title uses the document `<title>`; description uses the first `<meta name="description">` with case-insensitive name matching; missing or blank values return `null` and length `0`; non-empty values are trimmed and length matches `Array.from(text).length`.

## H1s

- **Input:** fetched HTML.
- **Output:** count and ordered text list.
- **Edge cases:** zero H1s, multiple H1s, empty H1, nested tags, and whitespace.
- **Errors:** no H1 is a valid result.
- **Acceptance:** count every `<h1>` in document order; include trimmed text for each, including `""` for an empty H1.

## Images without alt

- **Input:** fetched HTML and final page URL.
- **Output:** count and ordered source list for `<img>` elements that lack an `alt` attribute.
- **Edge cases:** empty `alt`, missing `src`, relative `src`, data URL, and duplicate sources.
- **Errors:** a missing source does not fail analysis.
- **Acceptance:** only absence of the `alt` attribute is reported; `alt=""` is present and is not reported. Resolve non-empty `src` values against the final page URL. Use the resolved URL where possible; use the literal source for a non-resolvable or non-HTTP source. Keep one entry per image, including duplicate sources.

## Broken links

- **Input:** anchors with `href` from fetched HTML.
- **Output:** number checked, number skipped by cap, and links with an HTTP status of 400 or higher or `status: null` on request failure.
- **Edge cases:** duplicate URL, relative URL, fragment, unsupported scheme, redirect, 3xx final response, 4xx/5xx, timeout, and malformed or unsafe destination.
- **Errors:** per-link timeout, network failure, and oversized response become a `BrokenLink` with `status: null` and reason `timeout`, `network_error`, or `response_too_large`. They do not fail the page analysis. Unsafe and invalid links are ignored.
- **Acceptance:** deduplicate normalized URLs; cap at 50 eligible unique links; use concurrency no higher than 5; only HTTP status 400 or higher and failed eligible requests appear in `broken`; 3xx responses after allowed redirect handling are not broken unless the final status is 400 or higher. `checked` counts completed HTTP responses. `skipped` counts eligible unique links after the cap only. Follow redirects only after revalidation.

## User interface

- **Input:** URL text field and submit action.
- **Output:** Empty, loading, error, or result state described in [PLAN.md](PLAN.md).
- **Edge cases:** rapid repeat submit, preserved input after error, no findings, and a response with some failed links.
- **Errors:** display the safe API message and keep the form usable for retry.
- **Acceptance:** empty state shows no fake findings; loading prevents duplicate submissions and gives progress feedback; error preserves the URL; result renders every returned field and clearly shows empty groups; partial link failures do not hide the rest of the result.
