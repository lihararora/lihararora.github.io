// Copy the Shiva static site into public/shiva.
//   node scripts/sync-shiva.mjs [path-to-shiva]   (default: ../shiva)
import fs from 'node:fs';
import path from 'node:path';

const src = path.resolve(process.argv[2] ?? '../shiva');
const out = path.resolve('public/shiva');
const parts = ['index.html', 'css', 'js', 'fonts'];
for (const p of parts) if (!fs.existsSync(path.join(src, p))) throw new Error(`Missing ${p} in ${src}`);

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const p of parts) fs.cpSync(path.join(src, p), path.join(out, p), { recursive: true });
console.log(`Synced Shiva from ${src} into public/shiva`);
