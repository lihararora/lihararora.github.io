// Navaratri, live: the next nine nights worked out in the browser (nava-calc.js), a countdown, and, while they are on,
// tonight's form of the Goddess. The nine forms are from the Devi Kavacha; one form a night is tradition.
import { navaratris } from './nava-calc.js';

export const NAVADURGA = [
  { name: 'Shailaputri', deva: 'शैलपुत्री', gloss: 'daughter of the mountain' },
  { name: 'Brahmacharini', deva: 'ब्रह्मचारिणी', gloss: 'the ascetic' },
  { name: 'Chandraghanta', deva: 'चन्द्रघण्टा', gloss: 'with the crescent bell' },
  { name: 'Kushmanda', deva: 'कूष्माण्डा', gloss: 'whose smile, tradition says, made the cosmic egg' },
  { name: 'Skandamata', deva: 'स्कन्दमाता', gloss: 'mother of Skanda' },
  { name: 'Katyayani', deva: 'कात्यायनी', gloss: 'daughter of the sage Katyayana' },
  { name: 'Kalaratri', deva: 'कालरात्रि', gloss: 'the dark night' },
  { name: 'Mahagauri', deva: 'महागौरी', gloss: 'the radiant white one' },
  { name: 'Siddhidatri', deva: 'सिद्धिदात्री', gloss: 'giver of perfections' },
];
const DAY = 86400000;
const fmt = (d) => d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const label = (k) => (k === 'Sharad' ? 'Sharad Navaratri, in autumn' : 'Chaitra Navaratri, in spring');

export function mountNavaratri(root) {
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const list = navaratris(now, 3);
  const on = list.find((n) => today >= n.start.getTime() && today < n.start.getTime() + 9 * DAY);
  const next = list.find((n) => n.start.getTime() > today);
  const night = on ? Math.floor((today - on.start.getTime()) / DAY) : -1;
  const days = next ? Math.round((next.start.getTime() - today) / DAY) : null;

  root.innerHTML = `<div class="nv-now">
      ${on ? `<p class="eyebrow">${label(on.kind)} · night ${night + 1} of 9</p><h4>Tonight: <span class="deva">${NAVADURGA[night].deva}</span> ${NAVADURGA[night].name}</h4><p>${NAVADURGA[night].gloss[0].toUpperCase() + NAVADURGA[night].gloss.slice(1)}.</p>`
        : next ? `<p class="eyebrow">The next nine nights</p><h4>${label(next.kind)}</h4><p class="nv-big">${days === 1 ? 'Tomorrow' : `In ${days} days`}</p><p>From ${fmt(next.start)}</p>` : ''}
      ${list.filter((n) => n !== on && n !== next).slice(0, 1).map((n) => `<p class="fine">Then ${label(n.kind)}, from ${fmt(n.start)}.</p>`).join('')}
    </div>
    <ol class="nv-nights">${NAVADURGA.map((f, i) => `<li class="${i === night ? 'on' : i < night ? 'past' : ''}"><b>${i + 1}</b><span class="deva">${f.deva}</span><span class="nv-name">${f.name}</span><span class="nv-gloss">${f.gloss}</span></li>`).join('')}</ol>
    <p class="fine">Navaratri begins on the first lunar day after the new moon of the months Ashvin (autumn) and Chaitra (spring). Worked out in your browser from the Moon and Sun, using an Indian sunrise, so a local almanac can differ by a day. The nine names are from the Devi Kavacha; giving each night one of them is living tradition, not scripture.</p>`;
}
