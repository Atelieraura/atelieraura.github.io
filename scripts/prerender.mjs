/**
 * Post build step. Bundles the server entry with esbuild, renders the page to
 * static HTML and writes it into dist/index.html. Also emits 404.html and
 * sitemap.xml. The client hydrates the prerendered markup, so crawlers and
 * answer engines receive complete content without running JavaScript.
 */
import { build } from "esbuild";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const work = join(root, ".prerender");
mkdirSync(work, { recursive: true });

await build({
  entryPoints: [join(root, "src/entry-server.tsx")],
  outfile: join(work, "server.mjs"),
  bundle: true,
  format: "esm",
  platform: "node",
  jsx: "automatic",
  loader: { ".css": "empty" },
  logLevel: "warning",
  banner: {
    js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);",
  },
});

const { render, SITE, structuredData } = await import(pathToFileURL(join(work, "server.mjs")).href);

let html = readFileSync(join(dist, "index.html"), "utf8");

function swap(pattern, replacement) {
  if (!pattern.test(html)) throw new Error(`Template is missing: ${pattern}`);
  html = html.replace(pattern, () => replacement);
}

const ld = JSON.stringify(structuredData()).replace(/</g, "\\u003c");
swap(
  /<script type="application\/ld\+json" id="jsonld">[\s\S]*?<\/script>/,
  `<script type="application/ld+json" id="jsonld">${ld}</script>`,
);
swap(/<div id="root"><\/div>/, `<div id="root">${render()}</div>`);
writeFileSync(join(dist, "index.html"), html);

// 404: a small standalone page that does not load the app. It also forwards the
// legacy /AtelierAura/ path (a project-site style URL) to the home page.
writeFileSync(
  join(dist, "404.html"),
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><script>if(/^\\/atelieraura\\/?(index\\.html)?$/i.test(location.pathname))location.replace("/"+location.search+location.hash)</script><meta name="theme-color" content="#E6E3DA"><title>Page not found | Atelier Aura</title><link rel="icon" href="/favicon.svg" type="image/svg+xml"><style>html{background:#E6E3DA;color:#08090B;font-family:system-ui,sans-serif}body{min-height:100svh;margin:0;display:grid;place-content:center;text-align:center;gap:1rem;padding:2rem}h1{font:italic 300 clamp(3rem,14vw,6rem)/1 Georgia,serif;margin:0;color:#4A6A84}a{color:#08090B;text-underline-offset:.3em}</style></head><body><h1>Lost frame.</h1><p>That page is not in the edit.</p><p><a href="/">Return to Atelier Aura</a></p></body></html>`,
);

const today = new Date().toISOString().slice(0, 10);
writeFileSync(
  join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${SITE.url}/</loc>\n    <lastmod>${today}</lastmod>\n    <priority>1.0</priority>\n  </url>\n</urlset>\n`,
);

rmSync(work, { recursive: true, force: true });
console.log("Prerendered index.html, 404.html and sitemap.xml");
