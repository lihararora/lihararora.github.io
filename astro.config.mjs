// @ts-check
import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import sitemap from '@astrojs/sitemap';
import externalLinks from './src/lib/external-links.mjs';

export default defineConfig({
  site: 'https://rahilarora.com',
  // Keep the journal's .html files and each Dharma project's directory index.
  build: { format: 'preserve' },
  integrations: [sitemap()],
  markdown: {
    shikiConfig: { theme: 'github-dark-dimmed' },
    processor: satteri({ hastPlugins: [externalLinks] }),
  },
});
