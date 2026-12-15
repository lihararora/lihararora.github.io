// One flat list of every story, each with its act (Na Ma Shi Va Ya) and its book (one of seven).
import { PARTS, BATTLES, TRIPURA } from './content.js';
import { ACTS, BOOKS, PLACE, EXTRA } from './acts.js';

const bookOf = (ref) => {
  const r = ref.toLowerCase();
  for (const b of ['shatarudra', 'kotirudra', 'vidyeshvara', 'kailasa', 'vayaviya', 'uma', 'rudra']) if (r.startsWith(b)) return b;
  return 'rudra';
};
// Keep only the quoted part of a lesson's basis: the words of the text, not our reading of it.
const quoteOf = (s) => (s.lesson?.basis && s.lesson.basis.includes('<i>') ? s.lesson.basis : null);

const old = [...PARTS.flatMap((p) => p.chapters), TRIPURA, ...BATTLES].map((s) => ({
  id: s.id, title: s.title, deva: s.deva, ref: s.ref, url: s.url, tale: s.tale, note: s.note, cosmos: s.cosmos,
  quote: quoteOf(s), act: PLACE[s.id], book: bookOf(s.ref), tripura: s.id === 'tripura',
}));

export const STORIES = [...old, ...EXTRA].filter((s) => s.act);
const missing = [...PARTS.flatMap((p) => p.chapters), ...BATTLES].filter((s) => !PLACE[s.id]).map((s) => s.id);
if (missing.length) console.warn('Stories without an act:', missing);

export const byId = Object.fromEntries(STORIES.map((s) => [s.id, s]));
export const actOf = Object.fromEntries(ACTS.map((a) => [a.key, a]));
export const bookOfKey = Object.fromEntries(BOOKS.map((b) => [b.key, b]));
export { ACTS, BOOKS };
