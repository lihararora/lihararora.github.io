import { getCollection, type CollectionEntry } from 'astro:content';
import { isExternal } from './external-links.mjs';

export type Post = CollectionEntry<'blog'>;

export const SITE = {
  title: 'Rahil Arora',
  tagline: 'Security · Fitness · Mindfulness',
  description: 'Notes on security, training the body, and slowing down the mind. By Rahil Arora.',
  email: 'contact@rahilarora.com',
};

type NavLink = { label: string; href: string; note?: string };
type NavItem = NavLink | { label: string; children: NavLink[] };

/** The spiritual pages, grouped under one menu item. */
export const TRADITIONS_LABEL = 'Dharma';
export const DHARMA: NavLink[] = [
  { label: 'Sanatan Cosmos', href: '/cosmos/', note: 'An interactive map of Sanatan Dharma' },
  { label: 'Shiva', href: '/shiva/', note: 'The Shiva Purana in five syllables' },
  { label: 'Shakti', href: '/shakti/', note: 'The Goddess in the Sri Yantra' },
];

export const NAV: NavItem[] = [
  { label: 'Writing', href: '/blog' },
  { label: 'Security', href: '/security-resources' },
  { label: TRADITIONS_LABEL, children: DHARMA },
  { label: 'Quotes', href: '/quotes' },
  { label: 'About', href: '/about' },
];

export const SOCIAL = [
  { label: 'GitHub', href: 'https://github.com/lihararora' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/lihararora' },
  { label: 'Twitter', href: 'https://twitter.com/lihararora' },
  { label: 'Instagram', href: 'https://www.instagram.com/lihararora/' },
  { label: 'Email', href: `mailto:${SITE.email}` },
];

export const PROJECTS = [
  { label: 'Vuln Management', href: 'https://vuln.management' },
  { label: 'Vegan Place', href: 'https://www.vegan.place/' },
  { label: 'Sanatan Cosmos', href: '/cosmos/' },
  { label: 'Shiva', href: '/shiva/' },
  { label: 'Shakti', href: '/shakti/' },
];

export const TOPICS = {
  security: { label: 'Security', color: '#7fb7ff' },
  mind: { label: 'Mind', color: '#d9b26a' },
  body: { label: 'Body', color: '#8fe3c7' },
  notes: { label: 'Notes', color: '#c9a6ff' },
} as const;

/** Published posts, newest first. */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection('blog', ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** Turn markdown into readable plain text (good enough for excerpts and meta tags). */
function plain(md: string): string {
  return md
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/^#{1,6}\s.*$/gm, ' ') // drop headings from excerpts
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[`*_>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** The text before <!--more-->, or the first ~60 words. */
export function excerpt(post: Post, words?: number): string {
  const body = post.body ?? '';
  const cut = body.includes('<!--more-->') ? body.split('<!--more-->')[0] : body;
  let text = plain(cut);
  const limit = words ?? (body.includes('<!--more-->') ? Infinity : 60);
  const parts = text.split(' ');
  if (parts.length > limit) text = parts.slice(0, limit).join(' ') + '…';
  return text;
}

export function readingMinutes(post: Post): number {
  return Math.max(1, Math.round(plain(post.body ?? '').split(' ').length / 220));
}

export const fmtDate = (d: Date, opts: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' }) =>
  d.toLocaleDateString('en-US', { ...opts, timeZone: 'UTC' });

/** Spread onto <a> in templates: links to other sites open in a new tab. */
export const linkAttrs = (href: string) => (isExternal(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {});
