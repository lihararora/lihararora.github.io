import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPosts, excerpt, SITE } from '../lib/site';

export async function GET(context: APIContext) {
  const posts = await getPosts();
  return rss({
    title: SITE.title,
    description: SITE.description,
    site: context.site!,
    trailingSlash: false, // /blog/slug, not /blog/slug/ (which 404s with file-style pages)
    items: posts.map((p) => ({
      title: p.data.title,
      pubDate: p.data.date,
      description: p.data.description ?? excerpt(p),
      link: `/blog/${p.id}`,
      categories: [p.data.topic],
    })),
  });
}
