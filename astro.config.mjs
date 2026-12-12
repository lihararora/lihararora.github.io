// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import externalLinks from './src/lib/external-links.mjs';

export default defineConfig({
  site: 'https://rahilarora.com',
  // 'file' keeps every existing URL working: /about -> about.html, /blog/ssl -> blog/ssl.html
  build: { format: 'file' },
  integrations: [sitemap()],
  markdown: {
    shikiConfig: { theme: 'github-dark-dimmed' },
    rehypePlugins: [externalLinks], // links to other sites open in a new tab
  },
});
