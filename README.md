# PageProbe

**Check your page SEO in seconds.**

PageProbe is a small web app for checking basic on-page SEO from a URL.

## Version 1

Planned checks: page title and character count, meta description and character count, H1 count and text, images missing an `alt` attribute, and broken links with HTTP status codes. These checks are planned; the current app is still the generated Next.js starter.

The current repository has Next.js App Router, TypeScript, Tailwind CSS, and Cheerio installed. See [SPEC.md](SPEC.md) for exact behavior and [PLAN.md](PLAN.md) for architecture and API types.

## Setup

Requirements: Node.js and npm.

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. Available commands: `npm run lint`, `npm run build`, `npm run start`.

## Usage

When Version 1 is implemented, enter a public page URL and submit it. The app will return the checks listed above. No account is needed.

## Limitations

Version 1 analyzes publicly reachable HTML only. It does not run JavaScript in the target page, crawl a site, follow sitemap files, or guarantee that a reported link is broken for every visitor. Network protections and analysis limits are defined in [AGENTS.md](AGENTS.md) and [SPEC.md](SPEC.md).

## Author

Zain Irfan
