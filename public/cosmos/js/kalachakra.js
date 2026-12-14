// Kalachakra, the Wheel of the Ages: a zoomable view of Puranic time, from the life of Brahma down to the
// present moment in Kali Yuga, with a short "breath of creation" prologue. Pure SVG, no dependencies.
// Facts and their sources are listed in docs/kalachakra-facts.md.

import { esc } from './ui.js';

const TAU = Math.PI * 2;
const fmt = (n) => Math.round(n).toLocaleString('en-US');
// Kali Yuga epoch: 3102 BCE. There is no year zero, so elapsed = year + 3102 - 1 (5,127 in 2026).
const KALI_ELAPSED = new Date().getFullYear() + 3101;
const KALI = 432000;
const MAHAYUGA = 4320000;
// How far through the current (28th) Mahayuga we are: Satya + Treta + Dvapara are past, plus elapsed Kali.
const MAHAYUGA_FRACTION = (MAHAYUGA - KALI + KALI_ELAPSED) / MAHAYUGA;

const MANUS = ['Svayambhuva', 'Svarochisha', 'Uttama', 'Tamasa', 'Raivata', 'Chakshusha', 'Vaivasvata',
  'Savarni', 'Daksha Savarni', 'Brahma Savarni', 'Dharma Savarni', 'Rudra Savarni', 'Deva Savarni', 'Indra Savarni'];

const YUGAS = [
  { key: 'satya', name: 'Satya Yuga', years: 1728000, legs: 4, color: '#F3EAD3' },
  { key: 'treta', name: 'Treta Yuga', years: 1296000, legs: 3, color: '#E9C46A' },
  { key: 'dvapara', name: 'Dvapara Yuga', years: 864000, legs: 2, color: '#F4A259' },
  { key: 'kali', name: 'Kali Yuga', years: 432000, legs: 1, color: '#D0574F' },
];

const PEOPLE = new Set(['deity', 'goddess', 'avatar', 'hero', 'sage', 'demon', 'saint']);

// ------------------------------------------------------------------ geometry (angles clockwise from 12 o'clock)
const pt = (r, a) => [+(Math.sin(a) * r).toFixed(2), +(-Math.cos(a) * r).toFixed(2)];
function seg(r0, r1, a0, a1) {
  const large = a1 - a0 > Math.PI ? 1 : 0;
  const [x0, y0] = pt(r1, a0), [x1, y1] = pt(r1, a1), [x2, y2] = pt(r0, a1), [x3, y3] = pt(r0, a0);
  return `M${x0} ${y0}A${r1} ${r1} 0 ${large} 1 ${x1} ${y1}L${x2} ${y2}A${r0} ${r0} 0 ${large} 0 ${x3} ${y3}Z`;
}
// Text that reads outward from the ring, flipped on the left half so it is never upside down.
function radial(r, a, text, cls = '') {
  const [x, y] = pt(r, a);
  const deg = (a * 180) / Math.PI - 90;
  const left = Math.sin(a) < -0.001;
  return `<text class="${cls}" x="${x}" y="${y}" transform="rotate(${(left ? deg + 180 : deg).toFixed(2)} ${x} ${y})" text-anchor="${left ? 'end' : 'start'}" dominant-baseline="middle">${esc(text)}</text>`;
}
function marker(r, a) {
  const [x, y] = pt(r, a), [x2, y2] = pt(r - 70, a);
  return `<g class="kc-now"><line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" /><circle class="kc-pulse" cx="${x}" cy="${y}" r="9" /><circle cx="${x}" cy="${y}" r="5" /></g>`;
}
function centre(lines) {
  return `<g class="kc-centre">${lines.map(([cls, t, dy]) => `<text class="${cls}" x="0" y="${dy}" text-anchor="middle">${esc(t)}</text>`).join('')}</g>`;
}

// ------------------------------------------------------------------ levels, outermost first
const R0 = 250, R1 = 300;

function lifeOfBrahma() {
  const n = 100, step = TAU / n, gap = 0.006;
  let s = '';
  for (let i = 0; i < n; i++) {
    const cls = i < 50 ? 'past' : i === 50 ? 'now zoomable' : 'future';
    s += `<path class="kc-seg ${cls}" d="${seg(R0, R1, i * step + gap, (i + 1) * step - gap)}"><title>Year ${i + 1} of Brahma</title></path>`;
  }
  const focus = 50.02 * step;
  s += `<text class="kc-side" x="${pt(360, Math.PI / 2)[0]}" y="0" text-anchor="middle">First half</text>`;
  s += `<text class="kc-side" x="${pt(360, 1.5 * Math.PI)[0]}" y="0" text-anchor="middle">Second half</text>`;
  s += marker(R1 + 22, focus);
  s += centre([['kc-big', '100 years', -14], ['kc-sub', 'the life of Brahma', 18], ['kc-tiny', '311.04 trillion human years', 46]]);
  return { svg: s, focus };
}

function dayOfBrahma() {
  // The day is drawn across the upper half, the night across the lower half.
  const start = -Math.PI / 2, span = Math.PI, unit = span / 1000;
  let s = `<path class="kc-seg night" d="${seg(R0, R1, Math.PI / 2, 1.5 * Math.PI)}"><title>Night of Brahma</title></path>`;
  let a = start, focus = 0;
  for (let i = 0; i < 14; i++) {
    a += 0.4 * unit; // sandhi, the length of a Satya Yuga
    const a0 = a, a1 = a + 71 * unit;
    const cls = i < 6 ? 'past' : i === 6 ? 'now zoomable' : 'future';
    s += `<path class="kc-seg ${cls}" d="${seg(R0, R1, a0 + 0.004, a1 - 0.004)}"><title>${i + 1}. ${MANUS[i]} Manu</title></path>`;
    s += radial(R1 + 14, (a0 + a1) / 2, MANUS[i], i === 6 ? 'kc-lab hot' : 'kc-lab');
    if (i === 6) focus = a0 + ((27 + MAHAYUGA_FRACTION) / 71) * (a1 - a0);
    a = a1;
  }
  s += `<text class="kc-side" x="0" y="${R1 + 46}" text-anchor="middle">Night of Brahma: the worlds rest in dissolution</text>`;
  s += marker(R0 - 8, focus).replace('kc-now', 'kc-now inward');
  s += centre([['kc-big', 'A day of Brahma', -10], ['kc-sub', 'Shveta Varaha Kalpa', 22], ['kc-tiny', '4.32 billion human years', 48]]);
  return { svg: s, focus };
}

function manvantara() {
  const n = 71, step = TAU / n, gap = 0.008;
  let s = '';
  for (let i = 0; i < n; i++) {
    const cls = i < 27 ? 'past' : i === 27 ? 'now zoomable' : 'future';
    s += `<path class="kc-seg ${cls}" d="${seg(R0, R1, i * step + gap, (i + 1) * step - gap)}"><title>Cycle ${i + 1} of 71</title></path>`;
    if (i === 0 || (i + 1) % 10 === 0 || i === 27) s += radial(R1 + 14, (i + 0.5) * step, i === 27 ? '28th, now' : String(i + 1), i === 27 ? 'kc-lab hot' : 'kc-lab dim');
  }
  const focus = (27 + MAHAYUGA_FRACTION) * step;
  s += marker(R0 - 8, focus).replace('kc-now', 'kc-now inward');
  s += centre([['kc-big', 'Vaivasvata', -12], ['kc-sub', 'the seventh manvantara', 20], ['kc-tiny', '71 cycles of the four ages · 306.72 million years', 46]]);
  return { svg: s, focus };
}

function mahayuga(graph) {
  let s = '', a = 0, focus = 0;
  const arcs = YUGAS.map((y) => { const span = (y.years / MAHAYUGA) * TAU; const r = { ...y, a0: a, a1: a + span }; a += span; return r; });
  for (const y of arcs) {
    const sp = (y.a1 - y.a0) / 12; // dawn and dusk: each a tenth of the main period, so a twelfth of the whole
    const zoom = y.key === 'kali' ? ' zoomable' : '';
    s += `<path class="kc-seg yuga${zoom}" style="--c:${y.color}" d="${seg(R0, R1, y.a0 + 0.01, y.a1 - 0.01)}"><title>${y.name}: ${fmt(y.years)} years</title></path>`;
    s += `<path class="kc-seg sandhya" d="${seg(R0, R1, y.a0 + 0.01, y.a0 + sp)}"><title>Dawn (sandhya)</title></path>`;
    s += `<path class="kc-seg sandhya" d="${seg(R0, R1, y.a1 - sp, y.a1 - 0.01)}"><title>Dusk (sandhyamsha)</title></path>`;
    const mid = (y.a0 + y.a1) / 2, [x, yy] = pt(y.key === 'kali' ? 196 : 178, mid);
    const legs = [0, 1, 2, 3].map((k) => `<rect class="kc-leg${k < y.legs ? ' on' : ''}" x="${x - 21 + k * 11}" y="${yy + 22}" width="6" height="16" rx="3" />`).join('');
    s += `<g class="kc-yname"><text x="${x}" y="${yy - 4}" text-anchor="middle" style="fill:${y.color}">${esc(y.name)}</text><text class="kc-tiny" x="${x}" y="${yy + 14}" text-anchor="middle">${fmt(y.years)} years</text>${legs}</g>`;
    s += starsOnArc(graph, y);
  }
  const k = arcs[3];
  focus = k.a0 + (KALI_ELAPSED / KALI) * (k.a1 - k.a0);
  s += marker(R0 - 8, focus).replace('kc-now', 'kc-now inward');
  s += centre([['kc-sub', 'the 28th cycle', -6], ['kc-tiny', '4,320,000 years', 20]]);
  return { svg: s, focus };
}

// Figures of each age, as clickable stars just outside the ring.
// Avatars come first, in their traditional order, then the best-connected figures of the age.
const AVATAR_ORDER = ['matsya', 'kurma', 'varaha', 'narasimha', 'vamana', 'parashurama', 'rama', 'balarama', 'krishna', 'buddha-avatar', 'kalki'];
const MAX_STARS = { satya: 13, treta: 12, dvapara: 14, kali: 6 };
function figuresOf(graph, era) {
  const all = graph.nodes.map((n, i) => ({ n, i })).filter(({ n }) => n.era === era && PEOPLE.has(n.type));
  const rank = (id) => { const k = AVATAR_ORDER.indexOf(id); return k < 0 ? 99 : k; };
  const avatars = all.filter(({ n }) => n.type === 'avatar').sort((p, q) => rank(p.n.id) - rank(q.n.id) || q.n.deg - p.n.deg);
  const others = all.filter(({ n }) => n.type !== 'avatar').sort((p, q) => q.n.deg - p.n.deg);
  const shown = [...avatars, ...others].slice(0, MAX_STARS[era] ?? 12);
  const k = shown.findIndex(({ n }) => n.id === 'kalki'); // foretold for the close of the age
  if (k >= 0) shown.push(...shown.splice(k, 1));
  return { shown, total: all.length };
}
function starsOnArc(graph, y) {
  const { shown } = figuresOf(graph, y.key);
  if (!shown.length) return '';
  const span = y.a1 - y.a0, pad = Math.min(0.05, span * 0.08);
  let s = '';
  shown.forEach(({ n, i }, k) => {
    const a = y.a0 + pad + ((k + 0.5) / shown.length) * (span - 2 * pad);
    const [x, yy] = pt(R1 + 24 + (k % 2) * 13, a);
    const avatar = n.type === 'avatar';
    s += `<g class="kc-star" data-node="${i}" tabindex="0" role="button" aria-label="${esc(n.name)}"><circle cx="${x}" cy="${yy}" r="${avatar ? 5.5 : 3.6}" style="fill:${graph.typeOf(i)?.color || '#fff'}" /><circle class="hit" cx="${x}" cy="${yy}" r="11" /><title>${esc(n.name)}</title></g>`;
    s += radial(R1 + 54, a, n.name.replace(' (Avatar)', ''), avatar ? 'kc-lab star avatar' : 'kc-lab star');
  });
  return s;
}

function kaliYuga(graph) {
  const total = TAU, dawn = total / 12, sliver = (KALI_ELAPSED / KALI) * total;
  let s = `<path class="kc-seg yuga" style="--c:#D0574F" d="${seg(R0, R1, 0.004, total - 0.004)}"><title>Kali Yuga: 432,000 years</title></path>`;
  s += `<path class="kc-seg sandhya" d="${seg(R0, R1, 0.004, dawn)}"><title>Dawn (sandhya): 36,000 years</title></path>`;
  s += `<path class="kc-seg sandhya" d="${seg(R0, R1, total - dawn, total - 0.004)}"><title>Dusk (sandhyamsha): 36,000 years</title></path>`;
  s += `<path class="kc-seg history" d="${seg(R0 - 6, R1 + 6, 0.002, sliver)}"><title>${fmt(KALI_ELAPSED)} years: all of recorded history</title></path>`;
  for (const [a, lab] of [[dawn / 2, 'dawn'], [total - dawn / 2, 'dusk']]) { const [x, y] = pt(R0 - 34, a); s += `<text class="kc-lab dim" x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle">${lab}</text>`; }
  for (let t = 1; t < 12; t++) s += `<line class="kc-tick" x1="${pt(R0 - 4, (t * total) / 12)[0]}" y1="${pt(R0 - 4, (t * total) / 12)[1]}" x2="${pt(R0 - 14, (t * total) / 12)[0]}" y2="${pt(R0 - 14, (t * total) / 12)[1]}" />`;
  // the sliver, called out
  const [hx, hy] = pt(R1 + 8, sliver / 2), [tx, ty] = pt(R1 + 64, 0.32);
  s += `<path class="kc-call" d="M${hx} ${hy}L${tx} ${ty}h40" /><text class="kc-lab hot" x="${tx + 46}" y="${ty - 8}">All of recorded history</text><text class="kc-tiny left" x="${tx + 46}" y="${ty + 12}">${fmt(KALI_ELAPSED)} years so far</text>`;
  // figures at the edges of the age
  for (const [id, f, lab] of [['parikshit', 0.035, 'Parikshit'], ['kalki', 0.975, 'Kalki, at the close']]) {
    const i = graph.idx(id);
    if (i == null) continue;
    const a = f * total, [x, y] = pt(R1 + 30, a);
    s += `<g class="kc-star" data-node="${i}" tabindex="0" role="button" aria-label="${esc(graph.nodes[i].name)}"><circle cx="${x}" cy="${y}" r="5" style="fill:${graph.typeOf(i)?.color}" /><circle class="hit" cx="${x}" cy="${y}" r="11" /></g>`;
    s += radial(R1 + 44, a, lab, 'kc-lab star');
  }
  s += marker(R0 - 8, sliver).replace('kc-now', 'kc-now inward');
  s += centre([['kc-big', 'Kali Yuga', -12], ['kc-sub', '432,000 years', 20], ['kc-tiny', 'began 3102 BCE', 46]]);
  return { svg: s, focus: sliver };
}

const LEVELS = [
  {
    key: 'life', crumb: 'Life of Brahma', draw: lifeOfBrahma,
    title: 'The life of Brahma', sub: 'Mahakalpa',
    body: () => `<p>Brahma, the creator, lives a hundred years. Each of his days is a <em>kalpa</em>, each night is as long, and each year holds 360 such days and nights.</p>
      <p class="kc-here">Now: the first day of his 51st year. The first half of his life is complete.</p>`,
    scale: 'Each segment is one year of Brahma: about 3.1 trillion human years.',
    src: 'Hindu units of time and Yuga cycle (Wikipedia), drawing on the Surya Siddhanta and the Puranas',
  },
  {
    key: 'kalpa', crumb: 'Day of Brahma', draw: dayOfBrahma,
    title: 'A day of Brahma', sub: 'Kalpa',
    body: () => `<p>One day holds fourteen <em>manvantaras</em>, each presided over by its own Manu, with a pause the length of a Satya Yuga before, between and after them. A night of the same length follows, in which the worlds rest in dissolution.</p>
      <p class="kc-here">Now: the Shveta Varaha Kalpa, in the age of the seventh Manu, Vaivasvata.</p>`,
    scale: 'The day is 1,000 cycles of the four ages: 4.32 billion human years.',
    src: 'Vishnu Purana III.1 (the Manus); Manvantara and Pralaya (Wikipedia). Names of the future Manus vary between texts',
  },
  {
    key: 'manvantara', crumb: 'Manvantara', draw: manvantara,
    title: 'The age of Vaivasvata Manu', sub: 'Manvantara',
    body: (g) => `<p>Each Manu presides over 71 cycles of the four ages. Vaivasvata, son of the sun, is the Manu whom the fish of the great flood carries to safety: in the Shatapatha Brahmana a fish, in the Puranas Vishnu's ${link(g, 'matsya', 'Matsya')} avatar.</p>
      <p class="kc-here">Now: the 28th cycle, about nine tenths of the way through. Meet ${link(g, 'manu', 'Vaivasvata Manu')}.</p>`,
    scale: 'Each segment is one cycle of the four ages: 4.32 million years.',
    src: 'Yuga cycle (Wikipedia); Bhagavata Purana 8.24 (Matsya and Satyavrata)',
  },
  {
    key: 'mahayuga', crumb: 'Four ages', draw: mahayuga,
    title: 'The four ages', sub: 'Chaturyuga',
    body: () => `<p>Four ages in the ratio 4 : 3 : 2 : 1. Each opens with a dawn and closes with a dusk, shown lighter, each a tenth as long as the age itself.</p>
      <p>In the Bhagavata Purana, dharma is a bull. It stands on four legs in Satya Yuga and loses a quarter in each age that follows, until a single leg remains in Kali.</p>
      <p class="kc-here">Each age shows its avatars and its best-connected figures. Tap a star to visit it in the cosmos.</p>`,
    scale: 'One full turn is 4,320,000 human years.',
    src: 'Manusmriti ch. 1; Mahabharata, Shanti Parva 231; Surya Siddhanta ch. 1; Bhagavata Purana 1.17.24 to 25 and 12.3.18 to 24',
  },
  {
    key: 'kali', crumb: 'Kali Yuga', draw: kaliYuga,
    title: 'Kali Yuga, the present age', sub: 'Kali Yuga',
    body: (g) => `<p>By the traditional reckoning Kali Yuga began at midnight on 17/18 February 3102 BCE, and it is held to begin with ${link(g, 'krishna', 'Krishna')}'s departure from the world. Of its 432,000 years about ${fmt(KALI_ELAPSED)} have passed: everything we call recorded history fits in the bright sliver. By this count we are still in the age's dawn.</p>
      <p>${link(g, 'kalki', 'Kalki')}, the tenth avatar, is foretold at its close.</p>
      <h4>Figures of recorded history</h4><div class="kc-chips">${historical(g)}</div>`,
    scale: `One full turn is 432,000 years. The sliver is ${fmt(KALI_ELAPSED)}.`,
    src: 'Hindu units of time (Wikipedia); Bhagavata Purana 12.2 (Kalki)',
  },
];

function link(g, id, label) {
  const i = g.idx(id);
  return i == null ? esc(label) : `<button class="kc-link" data-node="${i}">${esc(label)}</button>`;
}
function historical(g) {
  return g.nodes.map((n, i) => ({ n, i })).filter(({ n }) => n.era === 'historical' && PEOPLE.has(n.type))
    .sort((a, b) => b.n.deg - a.n.deg).slice(0, 16)
    .map(({ n, i }) => `<button class="kc-chip" data-node="${i}"><i style="background:${g.typeOf(i)?.color}"></i>${esc(n.name)}</button>`).join('');
}

// ------------------------------------------------------------------ prologue: the breath of creation
const PROLOGUE = [
  { title: 'Before the worlds', scene: 'waters',
    text: 'Between one creation and the next there are only the waters of dissolution. Vishnu lies alone upon them, resting on the great serpent Ananta, also called Shesha.',
    src: 'Bhagavata Purana 3.8.10 to 23' },
  { title: 'A lotus rises', scene: 'lotus',
    text: 'A lotus grows from his navel, and Brahma is born within it. This is why Vishnu is called Padmanabha, "he whose navel is a lotus".',
    src: 'Bhagavata Purana 3.8.14 to 19' },
  { title: 'A day of Brahma', scene: 'create',
    text: 'Brahma shapes the worlds and his day begins. It lasts a thousand cycles of the four ages: 4.32 billion human years, called a kalpa.',
    src: 'Manusmriti ch. 1; Surya Siddhanta ch. 1' },
  { title: 'Night falls', scene: 'night',
    text: 'When the day ends the worlds dissolve, and Brahma sleeps through a night as long as his day. Shaiva traditions see this rhythm of creation and dissolution in the dance of Shiva as Nataraja.',
    src: 'Bhagavata Purana on naimittika pralaya; Britannica, "Nataraja"' },
  { title: 'And again', scene: 'wheel',
    text: 'At dawn, creation begins once more. Days of Brahma become years, and a hundred years make his life. Time here is not a line but a wheel: the kalachakra.',
    src: 'Yuga cycle (Wikipedia)' },
];

const SCENES = {
  waters: `<g class="sc-waters">${[0, 1, 2, 3, 4].map((k) => `<path d="M-190 ${40 + k * 26}q47 -14 95 0t95 0t95 0t95 0" style="animation-delay:${-k * 0.7}s" />`).join('')}<ellipse class="sc-serpent" cx="0" cy="18" rx="92" ry="16" /><circle class="sc-glow" cx="0" cy="4" r="10" /></g>`,
  lotus: `<g class="sc-waters dim">${[0, 1, 2].map((k) => `<path d="M-190 ${70 + k * 26}q47 -14 95 0t95 0t95 0t95 0" />`).join('')}</g><g class="sc-lotus"><path class="stem" d="M0 70V-20" />${[-60, -30, 0, 30, 60].map((r) => `<path class="petal" style="--r:${r}deg" d="M0 -20c-14 -22 -14 -48 0 -66c14 18 14 44 0 66z" />`).join('')}<circle class="sc-glow" cx="0" cy="-48" r="7" /></g>`,
  create: `<g class="sc-create">${[0, 1, 2, 3].map((k) => `<circle r="40" style="animation-delay:${k * 0.9}s" />`).join('')}${Array.from({ length: 22 }, (_, k) => { const a = k * 2.4, r = 40 + ((k * 37) % 120); return `<circle class="spark" cx="${(Math.cos(a) * r).toFixed(1)}" cy="${(Math.sin(a) * r).toFixed(1)}" r="1.6" style="animation-delay:${(k % 7) * 0.4}s" />`; }).join('')}</g>`,
  night: `<g class="sc-night"><circle class="ring" r="118" />${Array.from({ length: 24 }, (_, k) => { const a = (k / 24) * TAU; return `<path class="flame" transform="rotate(${(a * 180) / Math.PI}) translate(0 -118)" d="M0 0c-5 -6 -3 -13 0 -19c3 6 5 13 0 19z" />`; }).join('')}<circle class="sc-glow" r="8" /></g>`,
  wheel: `<g class="sc-wheel"><circle r="120" /><circle r="22" />${Array.from({ length: 8 }, (_, k) => `<line x1="0" y1="-22" x2="0" y2="-120" transform="rotate(${k * 45})" />`).join('')}</g>`,
};

// ------------------------------------------------------------------ the view
export class Kalachakra {
  constructor(app, graph, { onSelect, onOpen, onClose } = {}) {
    Object.assign(this, { graph, onSelect, onOpen, onClose, level: 0, busy: false, isOpen: false });
    const el = (this.el = document.createElement('section'));
    el.className = 'kc';
    el.hidden = true;
    el.setAttribute('aria-label', 'Wheel of the Ages');
    el.innerHTML = `
      <header class="kc-top">
        <div><h2 class="kc-title">Wheel of the Ages</h2><nav class="kc-crumbs" aria-label="Zoom level"></nav></div>
        <button class="close kc-close" aria-label="Close the Wheel of the Ages">&times;</button>
      </header>
      <div class="kc-main">
        <div class="kc-stage"><svg class="kc-svg" viewBox="-500 -500 1000 1000" role="img" aria-label="Wheel of the Ages"><g class="kc-level"></g></svg>
          <div class="kc-zoom"><button class="btn ghost" data-z="-1" aria-label="Zoom out">‹ Wider</button><button class="btn gold" data-z="1" aria-label="Zoom in towards now">Closer to now ›</button></div>
        </div>
        <article class="kc-text" aria-live="polite"></article>
      </div>
      <div class="kc-prologue" hidden></div>`;
    app.appendChild(el);
    this.$ = (s) => el.querySelector(s);
    this.$('.kc-close').addEventListener('click', () => this.close());
    el.addEventListener('click', (e) => {
      const n = e.target.closest('[data-node]');
      if (n) { this.close(); this.onSelect?.(+n.dataset.node); return; }
      const z = e.target.closest('[data-z]');
      if (z) { this.zoom(+z.dataset.z); return; }
      const c = e.target.closest('[data-level]');
      if (c) { this.go(+c.dataset.level); return; }
      if (e.target.closest('.zoomable')) this.zoom(1);
      if (e.target.closest('[data-prologue]')) this.prologue(0);
    });
    el.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.kc-star')) { e.preventDefault(); e.target.click(); }
    });
    let lastWheel = 0;
    this.$('.kc-stage').addEventListener('wheel', (e) => {
      e.preventDefault();
      const now = performance.now();
      if (now - lastWheel < 750 || Math.abs(e.deltaY) < 8) return;
      lastWheel = now;
      this.zoom(e.deltaY < 0 ? 1 : -1);
    }, { passive: false });
    // pinch on touch screens
    let pinch = null;
    this.$('.kc-stage').addEventListener('touchstart', (e) => { if (e.touches.length === 2) pinch = dist(e.touches); }, { passive: true });
    this.$('.kc-stage').addEventListener('touchmove', (e) => {
      if (!pinch || e.touches.length !== 2) return;
      const d = dist(e.touches);
      if (d / pinch > 1.35) { this.zoom(1); pinch = null; } else if (d / pinch < 0.74) { this.zoom(-1); pinch = null; }
    }, { passive: true });
    this.$('.kc-stage').addEventListener('touchend', () => { pinch = null; });
    // capture phase, so Escape closes this view before the map reacts to it
    window.addEventListener('keydown', (e) => {
      if (!this.isOpen) return;
      if (e.key === 'Escape') { e.stopImmediatePropagation(); if (!this.$('.kc-prologue').hidden) this.endPrologue(); else this.close(); }
      else if (!this.$('.kc-prologue').hidden) { if (e.key === 'ArrowRight') this.prologue(this.pStep + 1); if (e.key === 'ArrowLeft') this.prologue(this.pStep - 1); }
      else if (e.key === '+' || e.key === '=' || e.key === 'ArrowRight') this.zoom(1);
      else if (e.key === '-' || e.key === 'ArrowLeft') this.zoom(-1);
    }, true);
  }

  open() {
    if (this.isOpen) return;
    this.isOpen = true;
    this.el.hidden = false;
    requestAnimationFrame(() => this.el.classList.add('show'));
    this.render(this.level, 'enter');
    this.onOpen?.();
    let seen = false;
    try { seen = localStorage.getItem('kc-prologue-seen') === '1'; } catch (e) { /* private mode */ }
    if (!seen) this.prologue(0);
    else this.$('.kc-close').focus({ preventScroll: true });
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.el.classList.remove('show');
    setTimeout(() => { if (!this.isOpen) this.el.hidden = true; }, 350);
    this.onClose?.();
  }

  zoom(dir) { this.go(this.level + dir); }

  go(k) {
    if (this.busy || k < 0 || k >= LEVELS.length || k === this.level) return;
    const g = this.$('.kc-level'), inward = k > this.level, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const [fx, fy] = pt(R1, this.focus ?? 0);
    g.style.transformOrigin = `${fx + 500}px ${fy + 500}px`;
    g.classList.add(inward ? 'leave-in' : 'leave-out');
    this.busy = true;
    setTimeout(() => {
      g.classList.remove('leave-in', 'leave-out');
      this.level = k;
      this.render(k, inward ? 'enter' : 'enter-out');
      this.busy = false;
    }, reduce ? 0 : 420);
  }

  render(k, anim) {
    const L = LEVELS[k], g = this.$('.kc-level');
    const { svg, focus } = L.draw(this.graph);
    this.focus = focus;
    g.innerHTML = svg;
    g.style.transformOrigin = '500px 500px';
    g.classList.remove('enter', 'enter-out');
    void g.getBoundingClientRect();
    if (anim) g.classList.add(anim);
    this.$('.kc-crumbs').innerHTML = LEVELS.map((l, i) => `<button data-level="${i}" ${i === k ? 'aria-current="step"' : ''}>${esc(l.crumb)}</button>`).join('<span aria-hidden="true">›</span>');
    this.$('.kc-text').innerHTML = `
      <p class="kc-eyebrow">${esc(L.sub)}</p><h3>${esc(L.title)}</h3>
      ${L.body(this.graph)}
      <p class="kc-scale">${esc(L.scale)}</p>
      <p class="kc-src">Sources: ${esc(L.src)}.</p>
      <p class="kc-note">These spans follow the Puranic and astronomical tradition. They measure sacred time, not geology or archaeology. <button class="kc-link" data-prologue>Replay the prologue</button></p>`;
    this.$('[data-z="-1"]').disabled = k === 0;
    this.$('[data-z="1"]').disabled = k === LEVELS.length - 1;
  }

  prologue(step) {
    if (step >= PROLOGUE.length) { this.endPrologue(); return; }
    if (step < 0) return;
    this.pStep = step;
    const p = PROLOGUE[step], box = this.$('.kc-prologue');
    box.hidden = false;
    box.innerHTML = `
      <div class="kc-p-inner">
        <svg class="kc-scene" viewBox="-200 -200 400 400" aria-hidden="true">${SCENES[p.scene]}</svg>
        <p class="kc-eyebrow">${step + 1} of ${PROLOGUE.length}</p>
        <h3>${esc(p.title)}</h3>
        <p class="kc-p-text">${esc(p.text)}</p>
        <p class="kc-src">${esc(p.src)}</p>
        <div class="kc-p-nav">
          <button class="btn ghost" data-p="skip">Skip</button>
          ${step > 0 ? '<button class="btn ghost" data-p="back">‹ Back</button>' : ''}
          <button class="btn gold" data-p="next">${step === PROLOGUE.length - 1 ? 'Enter the wheel' : 'Next ›'}</button>
        </div>
      </div>`;
    box.onclick = (e) => {
      const b = e.target.closest('[data-p]')?.dataset.p;
      if (b === 'next') this.prologue(step + 1);
      if (b === 'back') this.prologue(step - 1);
      if (b === 'skip') this.endPrologue();
    };
    box.querySelector('[data-p="next"]').focus({ preventScroll: true });
  }

  endPrologue() {
    this.$('.kc-prologue').hidden = true;
    try { localStorage.setItem('kc-prologue-seen', '1'); } catch (e) { /* private mode */ }
    this.$('.kc-close').focus({ preventScroll: true });
  }
}

function dist(t) { return Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY); }
export { LEVELS, PROLOGUE, SCENES, pt, seg, radial };
