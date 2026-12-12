// Copy the Sanatan Cosmos static site into public/cosmos; its top bar gets Rahil Arora's mark and name, linking home.
//   node scripts/sync-cosmos.mjs [path-to-sanatan-cosmos]   (default: ../sanatan-cosmos)
import fs from 'node:fs';
import path from 'node:path';

const src = path.resolve(process.argv[2] ?? '../sanatan-cosmos');
const out = path.resolve('public/cosmos');
const parts = ['index.html', 'css', 'js', 'fonts', 'vendor', 'generated'];
for (const p of parts) if (!fs.existsSync(path.join(src, p))) throw new Error(`Missing ${p} in ${src}`);

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const p of parts) fs.cpSync(path.join(src, p), path.join(out, p), { recursive: true });

const STYLE = `
  <style id="home-brand-style">
    .home-brand { display: inline-flex; align-items: center; gap: 10px; flex: none; text-decoration: none; color: var(--ink); }
    .home-brand img { width: 54px; height: 34px; filter: drop-shadow(0 0 10px rgba(217, 178, 106, 0.25)); }
    .home-brand img { transition: filter 0.2s; }
    .home-brand:hover img, .home-brand:focus-visible img { filter: drop-shadow(0 0 14px rgba(241, 213, 151, 0.6)); }
  </style>`;
// Rahil Arora's black hole mark replaces the Sanatan Cosmos title and takes the visitor home.
// Sanatan Cosmos's script binds a click handler to #brand, so a hidden stand-in keeps it happy.
const HOME_BRAND = `<a class="home-brand" href="/" aria-label="Rahil Arora, back to the home page"><img src="/images/blackhole.svg" alt="" width="54" height="34"></a>
      <span id="brand" hidden></span>`;

const indexPath = path.join(out, 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');
const brand = /<a class="brand" href="#" id="brand"[\s\S]*?<\/a>/;
if (!brand.test(html)) throw new Error('Could not find the Sanatan Cosmos title in its top bar');
// Visitors arriving from the main site go straight into the map: mark the intro as seen before main.js runs.
const SKIP_INTRO = `\n  <script>try { localStorage.setItem('cosmos-intro-seen', '1'); } catch (e) {}</script>`;
html = html.replace('</head>', `${STYLE}${SKIP_INTRO}\n</head>`).replace(brand, HOME_BRAND);
fs.writeFileSync(indexPath, html);
console.log(`Synced Sanatan Cosmos from ${src} into public/cosmos (top bar links home)`);
