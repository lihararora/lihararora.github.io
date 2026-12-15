// Copy the Shakti static site into public/shakti.
//   node scripts/sync-shakti.mjs [path-to-shiva]   (default: ../shakti)
import fs from 'node:fs';
import path from 'node:path';

const src = path.resolve(process.argv[2] ?? '../shakti');
const out = path.resolve('public/shakti');
const parts = ['index.html', 'css', 'js', 'fonts'];
for (const p of parts) if (!fs.existsSync(path.join(src, p))) throw new Error(`Missing ${p} in ${src}`);

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const p of parts) fs.cpSync(path.join(src, p), path.join(out, p), { recursive: true });
console.log(`Synced Shakti from ${src} into public/shakti`);
