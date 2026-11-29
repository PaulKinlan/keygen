# Key Gen

A Preact + Web Crypto web app for generating, exporting, and experimenting with
cryptographic keys (`HMAC`, `ECDSA`, `ECDH`, `AES-CBC`, `AES-CTR`, `AES-GCM`,
`AES-KW`, `RSA-OAEP`, `RSA-PSS`, and `RSASSA-PKCS1-v1_5`) directly in the
browser. All cryptography runs client-side via `crypto.subtle`; keys never leave
your device.

The site is built with [Vite](https://vite.dev/) and served by
[Cloudflare Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/)
— there is no server-side Worker script.

## Requirements

- [Node.js](https://nodejs.org/) 22+
- npm

## Usage

```sh
npm ci
npm run dev        # Vite dev server at http://localhost:5173/
```

Build and preview the production output locally with Wrangler (serves `./dist`
exactly as Cloudflare will):

```sh
npm run preview    # vite build && wrangler dev → http://localhost:8787/
```

Routes:

| Path       | Served file     |
| ---------- | --------------- |
| `/`        | `index.html`    |
| `/about`   | `about.html`    |
| (anything) | `404.html` (404) |

## Checks & tests

```sh
npm run typecheck              # tsc --noEmit
npm test                       # Vitest: Web Crypto keygen/export + build sanity
npm run build                  # vite build → ./dist
npx wrangler deploy --dry-run  # validate the Worker/assets bundle
```

## Deploy

```sh
npx wrangler login
npm run deploy     # vite build && wrangler deploy
```

Configuration lives in [`wrangler.jsonc`](./wrangler.jsonc) (static assets from
`./dist`, `404-page` not-found handling, Workers Logs and Traces enabled).

## Project layout

```
index.html, about.html, 404.html   Vite page entries
public/                            Static files copied verbatim (logo, favicon)
src/main.tsx                       Mounts the generator into #app
src/islands/Algorithm.tsx          Algorithm picker + generator root
src/ui/                            Preact components (config, usage, key output)
src/utils/                         Web Crypto helpers (hex/PEM export, op params)
src/styles.css                     Plain CSS, `color-scheme: light dark`
tests/                             Vitest suites
```

## License

Apache-2.0
