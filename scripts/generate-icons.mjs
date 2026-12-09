/**
 * Generates the app icon, favicon and social card sources from the same
 * geometry classes the site renders. PNG exports (icons and og-image.png) are
 * rasterised from these SVGs. Run with: npm run icons
 */
import { build } from "esbuild";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const tmp = join(root, ".prerender");
mkdirSync(tmp, { recursive: true });
mkdirSync(join(root, "public", "icons"), { recursive: true });

await build({
  entryPoints: [join(root, "src/brand/geometry.ts")],
  outfile: join(tmp, "geometry.mjs"),
  bundle: true,
  format: "esm",
  platform: "node",
  logLevel: "silent",
});
const { BrandMark, BrandPalette, Wordmark } = await import(pathToFileURL(join(tmp, "geometry.mjs")).href);

const mark = (stroke, width) =>
  `<g fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="butt" stroke-linejoin="miter">${BrandMark.strokes
    .map((s) => `<path d="${s.d}" stroke-opacity="${s.opacity}"/>`)
    .join("")}</g><circle cx="${BrandMark.light.cx}" cy="${BrandMark.light.cy}" r="${BrandMark.light.r * 1.5}" fill="${BrandPalette.diamondDeep}"/>`;

// Full bleed Bone tile. The mark stays inside the 80 percent maskable safe zone.
const icon = (size, strokeWidth) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="${size}" height="${size}" role="img" aria-label="Atelier Aura"><rect width="512" height="512" fill="${BrandPalette.bone}"/><g transform="translate(94 99) scale(2.7)">${mark(BrandPalette.void, strokeWidth)}</g></svg>\n`;

writeFileSync(join(root, "public", "icons", "app-icon.svg"), icon(512, 3.4));
writeFileSync(join(root, "public", "favicon.svg"), icon(64, 5));

const word = Wordmark.build("ATELIER AURA");
const og = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
<defs><radialGradient id="glow" cx="0.74" cy="0.4" r="0.55"><stop offset="0" stop-color="#F4FBFF"/><stop offset="0.35" stop-color="#94BCD8" stop-opacity="0.55"/><stop offset="1" stop-color="#E6E3DA" stop-opacity="0"/></radialGradient></defs>
<rect width="1200" height="630" fill="${BrandPalette.bone}"/>
<rect width="1200" height="630" fill="url(#glow)"/>
<g transform="translate(690 40) scale(4.2)">${mark(BrandPalette.void, 1.6)}</g>
<path d="${word.d}" transform="translate(80 84) scale(1.1)" fill="none" stroke="${BrandPalette.void}" stroke-width="1.5"/>
<text x="80" y="392" fill="${BrandPalette.void}" font-family="'Cormorant Garamond', Georgia, serif" font-weight="300" font-size="118" letter-spacing="-3">Brands, set in</text>
<text x="80" y="508" fill="#4A6A84" font-family="'Cormorant Garamond', Georgia, serif" font-weight="300" font-style="italic" font-size="118" letter-spacing="-3">motion.</text>
<text x="80" y="574" fill="#586065" font-family="'JetBrains Mono', monospace" font-size="20" letter-spacing="6">MOTION GRAPHICS AND VIDEO STUDIO</text>
</svg>
`;
writeFileSync(join(root, "public", "og-image.svg"), og);
rmSync(join(tmp, "geometry.mjs"), { force: true });
console.log("Icons and social card sources written");
