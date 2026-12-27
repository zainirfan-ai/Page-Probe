<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project rules

- Stack: Next.js 16.5.3 App Router, React 19, TypeScript strict mode, Tailwind CSS 4, Node.js runtime, and Cheerio 1.2.0. Do not add a `src` directory.
- Current folders: `app/` has the starter page, layout, and global CSS; `public/` has static assets. Planned API route: `app/api/analyze/route.ts`. See [PLAN.md](PLAN.md) for the target structure and contract.
- Use the existing `@/*` TypeScript path alias. Keep server fetching and parsing on the server. Keep client components limited to interactive UI.
- Commands: `npm run dev`, `npm run lint`, `npm run build`, `npm run start`.
- Use small, typed functions, clear names, and existing formatting. Do not add dependencies unless a documented requirement cannot be met with the current stack.

## Security requirements

- Every outgoing network request must go through one shared `safeFetch` helper. This includes the submitted page and every page link.
- `safeFetch` accepts only `http:` and `https:` URLs. Reject credentials in URLs, localhost names, and private, loopback, link-local, reserved, or otherwise non-public IPv4 and IPv6 addresses. Resolve hostnames and validate every resolved address before connecting; prevent DNS rebinding by ensuring the actual connection uses a validated address. Revalidate the destination on every redirect. Do not rely only on string checks.
- Set an 8 second total timeout per `safeFetch` call, including redirect handling. Limit response bodies to 1 MiB and cancel the body when the limit is exceeded. Follow no more than 5 redirects.
- Analyze no more than 50 unique HTTP(S) links from a page, with at most 5 link checks running at once. These limits are per analysis request.
- Do not expose stack traces, internal addresses, or raw network errors to the client. Return stable, user-safe error codes and messages.

## Never do

- Never add login, a database, paid APIs, analytics, or unrelated product features to Version 1.
- Never fetch a user URL from the browser. Never bypass `safeFetch`, even for redirects or link checks.
- Never use unbounded concurrency, fetch more than the stated link cap, or read an unbounded response body.
- Never claim planned features are implemented. Keep scope aligned with [SPEC.md](SPEC.md).

## Definition of done

For each implementation task, `npm run lint` and `npm run build` must pass. Follow the task's additional checks in [TASKS.md](TASKS.md). Do not mark a task complete when either command fails.
