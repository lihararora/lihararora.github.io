import fs from 'node:fs';
import path from 'node:path';

// The journal owns the page, styles and customized interactions for each project.
export function syncProject(name, source, customModules) {
  const src = path.resolve(source);
  const out = path.resolve('public', name);
  const parts = ['js', 'fonts'];
  if (name === 'cosmos') parts.push('generated', 'vendor');
  for (const part of parts) {
    if (!fs.statSync(path.join(src, part)).isDirectory()) throw new Error(`Missing ${part} in ${src}`);
  }
  const keep = new Set(['main.js', ...customModules].map(file => path.join(src, 'js', file)));
  for (const part of parts) {
    fs.cpSync(path.join(src, part), path.join(out, part), {
      recursive: true,
      filter: file => !keep.has(file)
    });
  }
  console.log(`Synced ${name} assets from ${src} into ${out}`);
}
