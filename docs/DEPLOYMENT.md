# Deployment

The app is a static export — no server required.

```bash
npm ci
npm run build      # produces ./out
```

- **Netlify / Cloudflare Pages / GitHub Pages / Vercel**: publish the `out/` directory (build command `npm run build`, publish dir `out`). `trailingSlash` is enabled, so every route is a folder with an `index.html`.
- **Sub-path hosting** (e.g. GitHub Pages project site): set `basePath` and `assetPrefix` in `next.config.mjs`, and change `icons: { icon: '/icon.svg' }` in `src/app/layout.tsx` to include the base path.
- **Local / school LAN**: `npm start` (serves `out/`), or copy `out/` to any web server. Works offline once loaded; progress is per-browser.

Privacy: no analytics, no network calls, no accounts. All progress stays in the browser’s `localStorage`.
