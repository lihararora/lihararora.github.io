# rahilarora.com

Personal site of Rahil Arora: security, fitness and mindfulness. Built with [Astro](https://astro.build), deployed to GitHub Pages by GitHub Actions, served through Cloudflare.

## Develop

```sh
npm install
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

Opening paragraph, shown as the excerpt on the home page.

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
| `src/styles/global.css` | All styles (tokens at the top) |
| `src/scripts/sky.js` | Background stars, Sanatan Cosmos card, topic filters, rotating quote, mobile menu |
| `src/scripts/blackhole.js` | The home page animation: mind, body and security drawn into the soul |
| `public/cosmos/` | Sanatan Cosmos, a static copy served at `/cosmos/` |
| `public/` | Images, fonts, favicon, `CNAME`, `keybase.txt` |

## Updating Sanatan Cosmos

`public/cosmos/` is a copy of the Sanatan Cosmos site, with a link back to the home page added to its top bar.
After changing Sanatan Cosmos, rebuild it and sync the copy (this re-adds the back link):

```sh
(cd ../sanatan-cosmos && node tools/build.mjs)
node scripts/sync-cosmos.mjs ../sanatan-cosmos
```

## Analytics

Cloudflare Web Analytics is injected automatically at the Cloudflare edge, so there is no snippet in the code.
