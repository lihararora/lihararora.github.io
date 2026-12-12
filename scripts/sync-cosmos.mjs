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
    .home-brand span { font-family: var(--serif); font-size: 23px; font-weight: 500; letter-spacing: 0.04em; transition: color 0.2s; }
    .home-brand:hover span, .home-brand:focus-visible span { color: var(--gold-2); }
    @media (max-width: 760px) { .home-brand span { display: none; } }
  </style>`;
// Rahil Arora's mark and name replace the Sanatan Cosmos title and take the visitor home.
// Sanatan Cosmos's script binds a click handler to #brand, so a hidden stand-in keeps it happy.
const HOME_BRAND = `<a class="home-brand" href="/" aria-label="Rahil Arora, back to the home page"><img src="/images/blackhole.svg" alt="" width="54" height="34"><span>Rahil Arora</span></a>
      <span id="brand" hidden></span>`;

const indexPath = path.join(out, 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');
const brand = /<a class="brand" href="#" id="brand"[\s\S]*?<\/a>/;
if (!brand.test(html)) throw new Error('Could not find the Sanatan Cosmos title in its top bar');
html = html.replace('</head>', `${STYLE}\n</head>`).replace(brand, HOME_BRAND);
fs.writeFileSync(indexPath, html);
console.log(`Synced Sanatan Cosmos from ${src} into public/cosmos (top bar links home)`);
