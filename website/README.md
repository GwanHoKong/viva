# VIVA case-study website

This directory contains the static source for the VIVA project website:

<https://vivafromlikelionatberkeley.ghkong-works.workers.dev/>

The site presents the team's Spring 2026 project chronologically across seven
pages: origin, pivot, product, AI features, impact, and team.

## Local preview

Serve this directory with any static HTTP server. For example, from the
repository root:

```bash
python3 -m http.server 8000 --directory website
```

Then open <http://localhost:8000/>.

## Cloudflare Workers deployment

The root `wrangler.jsonc` points Cloudflare Workers static assets at this
directory. With access to the corresponding Cloudflare account, deploy from
the repository root:

```bash
npx wrangler deploy
```

No build command or generated output directory is required.
