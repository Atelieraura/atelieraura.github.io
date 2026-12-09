# Atelier Aura

Single-page, mobile-first, installable (PWA) motion studio site. React 19 + TypeScript (class components), custom animation engine, WebGL hero, prerendered for SEO.

## Deploy

1. Create the repo `atelieraura.github.io` in the Atelieraura GitHub org.
2. Push this folder to `main`.
3. Settings > Pages > Source: **GitHub Actions**.
4. After the first `npm install`, commit `package-lock.json`, then change the workflow to `npm ci` with `cache: npm`.

## Commands

- `npm install`
- `npm run dev`
- `npm run build` (typecheck, Vite build, prerender to `dist/`)
- `npm run icons` (regenerates SVG icon sources from the brand geometry)

## Install as an app

- iPhone: Safari > Share > Add to Home Screen (uses the apple-touch-icon).
- Android/desktop Chrome: the install button in the footer, or the browser install prompt.

## Copy

Text lives in `src/content/copy.ts`; links and metadata in `src/config/site.ts`.
