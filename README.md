# rahilarora.com

Personal site of Rahil Arora: security, fitness and mindfulness. Built with [Astro](https://astro.build), deployed to GitHub Pages by GitHub Actions, served through Cloudflare.

## Develop

Use Node.js 24 and npm. The repository includes the pages, assets and generated Cosmos data needed to build the site on its own.

```sh
npm ci
npm run dev       # http://localhost:4321
npm run build     # static site in dist/
npm run preview   # serve dist/
```

## Write a post

Add `src/content/blog/<slug>.md`. It is published at `/blog/<slug>`.

```md
---
title: "My New Post"
date: 2027-01-15
topic: mind            # mind | security | body | notes
image: /images/my-post.jpeg   # optional header image, put the file in public/images/
description: Optional one-line summary for search and social cards
draft: false
---

Opening paragraph, used in the excerpt.

<!--more-->

The rest of the post.
```

Push to `master` and the site deploys in about a minute.

## Where things live

| Path | What |
| --- | --- |
| `src/content/blog/` | Posts (markdown) |
| `src/pages/` | Routes: home, writing, post template, about, quotes, security resources, privacy, RSS |
| `src/data/quotes.json` | Quotes to Live By |
| `src/lib/site.ts` | Navigation, social links, topics and their colours, helpers |
| `src/layouts/`, `src/components/` | Page shell and building blocks |
| `src/styles/global.css` | Journal styles |
| `src/components/SiteHeader.astro`, `src/scripts/navigation.js` | Shared header and mobile menu |
| `src/scripts/site.js` | Topic filters and shuffled quotes |
| `src/pages/{cosmos,shiva,shakti}/index.astro` | Dharma pages with the site header above the project controls |
| `public/{cosmos,shiva,shakti}/` | Project data, fonts, styles and scripts |
| `public/dharma/` | Shared artwork, controls and styles for Shiva and Shakti |
| `public/` | Images, fonts, favicon, `CNAME`, `keybase.txt` |
| `art/` | Optional artwork generators. Run from the repo root with Python, NumPy and Pillow. The finished images are checked in. |

## Updating Dharma projects

Edit the published guides in this repository. No sibling projects are required for local development or GitHub Pages.

The following commands are optional imports from separate source checkouts. To regenerate the Cosmos data from its original inputs, you need the Sanatan Cosmos source project and its build tool. The sync commands accept an explicit path if the checkout is elsewhere. The scripts copy shared assets and modules while preserving this site's Astro pages, styles and customized JavaScript. Review upstream changes to those files separately. Check the diff and run `npm run build` before pushing.

```sh
(cd ../sanatan-cosmos && node tools/build.mjs)
node scripts/sync-cosmos.mjs ../sanatan-cosmos
node scripts/sync-shiva.mjs ../shiva
node scripts/sync-shakti.mjs ../shakti
```

## Analytics

Cloudflare Web Analytics is injected automatically at the Cloudflare edge, so there is no snippet in the code.
