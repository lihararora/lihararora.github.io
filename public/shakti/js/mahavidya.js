// The ten Mahavidyas around Sati. "Wheel" shows Kinsley's most common order; "As the Brihaddharma places them" moves
// nine to the directions that text gives (Brihaddharma Purana, Madhya Khanda 6.128 to 131, after Kinsley), leaving
// Bhairavi (absent from that version) and Kamala (named, but given no direction) to one side.
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent?.append(e); return e; };

export const MAHAVIDYAS = [
  { name: 'Kali', ini: 'का', deva: 'काली', dir: 'S', line: 'Black and naked, garlanded with severed heads, sword in hand, standing on Shiva in the cremation ground. The first of the ten.', color: '#c9c6bd' },
  { name: 'Tara', ini: 'ता', deva: 'तारा', dir: 'UP', line: 'Blue, in a tiger skin, standing on a corpse with sword, scissors and skull bowl: she who carries one across.', color: '#6f9fd8' },
  { name: 'Tripura Sundari', ini: 'त्रि', deva: 'त्रिपुरसुन्दरी', dir: 'SW', line: 'She who is sixteen: a queen on a couch whose legs are gods, holding noose, goad, sugarcane bow and flower arrows. The Sri Chakra is hers.', color: '#f08fb0' },
  { name: 'Bhuvaneshvari', ini: 'भु', deva: 'भुवनेश्वरी', dir: 'E', line: 'Mistress of the world, with goad and noose, granting boons and removing fear.', color: '#ffd38a' },
  { name: 'Chhinnamasta', ini: 'छि', deva: 'छिन्नमस्ता', dir: 'W', line: 'Holding her own severed head; three streams of blood feed her and her two attendants. Life feeding on itself.', color: '#ff5a6e' },
  { name: 'Bhairavi', ini: 'भै', deva: 'भैरवी', dir: null, line: 'The fierce one, glowing red, with garland of heads, rosary and book.', color: '#ff7a2f' },
  { name: 'Dhumavati', ini: 'धू', deva: 'धूमावती', dir: 'SE', line: 'An old widow in white on a horseless chariot with a crow on its banner, holding a winnowing basket.', color: '#9aa3b5' },
  { name: 'Bagalamukhi', ini: 'ब', deva: 'बगलामुखी', dir: 'N', line: 'All in yellow, pulling a demon\'s tongue and raising a club: the power to freeze an enemy\'s speech.', color: '#f5d742' },
  { name: 'Matangi', ini: 'मा', deva: 'मातङ्गी', dir: 'NW', line: 'Dark, in red, flanked by parrots, offered leftover food: the goddess of what is outside, with power over speech.', color: '#5fd0bd' },
  { name: 'Kamala', ini: 'क', deva: 'कमला', dir: null, line: 'Golden on a lotus while elephants pour water over her: Lakshmi, giver of good fortune.', color: '#ffb347' },
];
// Shodashi also appears in the Brihaddharma's layout, at the northeast, counted separately from Tripura Sundari.
const DIRS = { N: [0, -1], NE: [0.71, -0.71], E: [1, 0], SE: [0.71, 0.71], S: [0, 1], SW: [-0.71, 0.71], W: [-1, 0], NW: [-0.71, -0.71], UP: [0, -0.5] };

export function mountMahavidyas(root, intro, go) {
  root.innerHTML = `<div class="dd-head"><p class="eyebrow">Mahabhagavata and Brihaddharma Puranas · after Kinsley</p><h3>Ten Forms, One Goddess</h3><p>${intro}</p></div>
    <div class="mv-grid"><div class="mv-stage"></div><div class="mv-side">
      <div class="st-modes" role="tablist"><button type="button" role="tab" data-mv="wheel" aria-selected="true">The ten</button><button type="button" role="tab" data-mv="dirs" aria-selected="false">As one text places them</button></div>
      <div class="mv-detail" aria-live="polite"><p class="fine">Tap a goddess.</p></div><p class="mv-note" hidden>The Brihaddharma Purana sets nine of them around Shiva: Kali in front, to the south, Tara above, the others at the directions, with Shodashi at the northeast. Kamala is named but given no place, and Bhairavi is not in this version. A different text, the Mahabhagavata, arranges them differently.</p>
    </div></div>`;
  const svg = el('svg', { viewBox: '-470 -450 940 960', class: 'mv-svg', role: 'img', 'aria-label': 'The ten Mahavidyas around Sati' }, root.querySelector('.mv-stage'));
  el('circle', { r: 300, class: 'mv-orbit' }, svg);
  const hub = el('g', {}, svg); el('circle', { r: 70, class: 'mv-hub' }, hub);
  const h = el('text', { y: 2, class: 'mv-hubtxt' }, hub); h.textContent = 'सती';
  const h2 = el('text', { y: 30, class: 'mv-hubsub' }, hub); h2.textContent = 'Sati';
  const compass = el('g', { class: 'mv-compass' }, svg);
  for (const [k, [x, y]] of Object.entries(DIRS)) if (k !== 'UP') { const r = k.length === 2 ? 450 : 400; const t = el('text', { x: x * r, y: y * r + 5, class: 'mv-dir' }, compass); t.textContent = k; }
  const ghost = el('g', { class: 'mv-ghost' }, svg);
  el('circle', { cx: 212, cy: -212, r: 30, class: 'mv-ghostdot' }, ghost);
  const gt = el('text', { x: 212, y: -156, class: 'mv-name' }, ghost); gt.textContent = 'Shodashi';
  const nodes = MAHAVIDYAS.map((m, i) => {
    const g = el('g', { class: 'mv-node', tabindex: 0, role: 'button', 'aria-label': m.name }, svg);
    g.style.setProperty('--m', m.color);
    el('circle', { r: 34, class: 'mv-dot' }, g);
    const t = el('text', { y: 8, class: 'mv-deva' }, g); t.textContent = m.ini;
    const n = el('text', { y: 56, class: 'mv-name' }, g); n.textContent = m.name;
    g.addEventListener('click', () => show(i)); g.addEventListener('keydown', (e) => { if (e.key === 'Enter') show(i); });
    return g;
  });
  const wheel = MAHAVIDYAS.map((m, i) => { const a = (-90 + i * 36) * (Math.PI / 180); return [300 * Math.cos(a), 300 * Math.sin(a)]; });
  const dirs = MAHAVIDYAS.map((m) => (m.dir ? [DIRS[m.dir][0] * 300, DIRS[m.dir][1] * 300] : null));
  let side = 0;
  const dirPos = dirs.map((p) => p || [side++ === 0 ? -360 : 360, 410]);
  const place = (pos, faded) => nodes.forEach((g, i) => { g.style.transform = `translate(${pos[i][0].toFixed(1)}px, ${pos[i][1].toFixed(1)}px)`; g.classList.toggle('aside', !!faded && !MAHAVIDYAS[i].dir); });
  place(wheel);
  const detail = root.querySelector('.mv-detail'), note = root.querySelector('.mv-note');
  function show(i) {
    const m = MAHAVIDYAS[i];
    nodes.forEach((g, k) => g.classList.toggle('sel', k === i));
    detail.innerHTML = `<p class="mv-title" style="color:${m.color}">${m.name} <span class="deva">${m.deva}</span></p><p>${m.line}</p>${m.dir ? '' : '<p class="fine">Not placed at a direction in the Brihaddharma layout.</p>'}`;
  }
  root.querySelectorAll('[data-mv]').forEach((b) => b.addEventListener('click', () => {
    root.querySelectorAll('[data-mv]').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
    const d = b.dataset.mv === 'dirs';
    place(d ? dirPos : wheel, d); note.hidden = !d; root.classList.toggle('dirs', d);
  }));
}
