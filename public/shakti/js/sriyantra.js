// The Sri Yantra, drawn exactly. The nine triangles follow Pustynski, "On Mathematical Complexity of Sriyantra",
// Indian Journal of History of Science 49.3 (2014), Table 1: the unique solution with ten corners on the circle,
// all triple crossings exact, and the central circle concentric (research/lalita-yantra-bhagavata.md).
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent?.append(e); return e; };

// In a unit circle with y pointing up: [apex y, base y, base half-width]. Five point down (Shakti), four up (Shiva).
export const DOWN = [[-0.101410, 0.793460, 0.608623], [-0.840120, 0.476363, 0.635817], [-1, 0.279461, 0.960157], [-0.498053, 0.173533, 0.312424], [-0.279461, 0.057031, 0.258935]];
export const UP = [[0.476363, -0.101410, 0.356772], [1, -0.279461, 0.960157], [0.793460, -0.498053, 0.650884], [0.279461, -0.840120, 0.542400]];
export const BINDU_R = 0.057031;

// The nine enclosures (avaranas), outermost first, and how far out each reaches in units of the triangle circle.
export const RINGS = [
  { key: 1, name: 'Trailokya Mohana', gloss: 'Enchanter of the three worlds', part: 'the outer square and its four gates' },
  { key: 2, name: 'Sarvasha Paripuraka', gloss: 'Fulfiller of every hope', part: 'the lotus of sixteen petals' },
  { key: 3, name: 'Sarva Sankshobhana', gloss: 'Stirrer of all', part: 'the lotus of eight petals' },
  { key: 4, name: 'Sarva Saubhagyadayaka', gloss: 'Giver of all good fortune', part: 'the ring of fourteen triangles' },
  { key: 5, name: 'Sarvartha Sadhaka', gloss: 'Accomplisher of every aim', part: 'the outer ring of ten triangles' },
  { key: 6, name: 'Sarva Rakshakara', gloss: 'Protector of all', part: 'the inner ring of ten triangles' },
  { key: 7, name: 'Sarva Rogahara', gloss: 'Remover of every ill', part: 'the ring of eight triangles' },
  { key: 8, name: 'Sarva Siddhiprada', gloss: 'Giver of every attainment', part: 'the central triangle' },
  { key: 9, name: 'Sarvanandamaya', gloss: 'Made of all bliss', part: 'the bindu, the point at the centre' },
];
// Radial extent of each enclosure (in triangle-circle units), used to light a ring when it is chosen.
const BANDS = [[2.0, 2.16], [1.36, 1.72], [1.02, 1.34], [0.66, 1.0], [0.46, 0.66], [0.3, 0.46], [0.13, 0.3], [0.06, 0.13], [0, 0.06]];

const tri = ([apex, base, half], r) => `M0 ${(-apex * r).toFixed(2)} L${(half * r).toFixed(2)} ${(-base * r).toFixed(2)} L${(-half * r).toFixed(2)} ${(-base * r).toFixed(2)} Z`;
function petals(n, r0, r1) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2, da = Math.PI / n;
    const p = (rr, aa) => `${(rr * Math.cos(aa)).toFixed(2)} ${(rr * Math.sin(aa)).toFixed(2)}`;
    d += `M${p(r0, a - da)} Q${p(r1 * 0.98, a - da * 0.55)} ${p(r1, a)} Q${p(r1 * 0.98, a + da * 0.55)} ${p(r0, a + da)} `;
  }
  return d;
}
function bhupura(h, g, depth) {
  const pts = [[-h, -h], [-g, -h], [-g, -h - depth], [g, -h - depth], [g, -h], [h, -h], [h, -g], [h + depth, -g], [h + depth, g], [h, g], [h, h], [g, h], [g, h + depth], [-g, h + depth], [-g, h], [-h, h], [-h, g], [-h - depth, g], [-h - depth, -g], [-h, -g]];
  return 'M' + pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join(' L') + ' Z';
}

/** Draw the yantra into `parent` with triangle-circle radius r. Returns { group, rings: [9 highlight elements] }. */
export function drawSriYantra(parent, r = 145) {
  const g = el('g', { class: 'sy' }, parent);
  const hl = el('g', { class: 'sy-hl' }, g);
  const rings = BANDS.map(([a, b], i) => {
    if (i === 0) { const c = r * 1.92; return el('path', { d: bhupura(r * 2.06, r * 0.32, r * 0.18) + ` M${c} 0 A${c} ${c} 0 1 0 ${-c} 0 A${c} ${c} 0 1 0 ${c} 0 Z`, 'fill-rule': 'evenodd', class: 'sy-band', 'data-ring': 1 }, hl); }
    if (b <= 0.06) return el('circle', { r: r * 0.06, class: 'sy-band', 'data-ring': 9 }, hl);
    // an annulus: outer circle minus inner circle (even-odd)
    const ring = (rr) => `M${rr} 0 A${rr} ${rr} 0 1 0 ${-rr} 0 A${rr} ${rr} 0 1 0 ${rr} 0 Z`;
    return el('path', { d: ring(b * r) + ' ' + ring(a * r), 'fill-rule': 'evenodd', class: 'sy-band', 'data-ring': i + 1 }, hl);
  });
  // the outer square, three lines with gates
  for (const k of [0, 1, 2]) el('path', { d: bhupura(r * 2.12 - k * 9, r * 0.32 - k * 4, r * 0.18), class: 'sy-line sy-square' }, g);
  for (const k of [0, 1, 2]) el('circle', { r: r * (1.78 + k * 0.06), class: 'sy-line sy-circle' }, g);
  el('path', { d: petals(16, r * 1.36, r * 1.72), class: 'sy-line sy-petal' }, g);
  el('circle', { r: r * 1.36, class: 'sy-line sy-circle' }, g);
  el('path', { d: petals(8, r * 1.02, r * 1.34), class: 'sy-line sy-petal' }, g);
  el('circle', { r, class: 'sy-line sy-circle' }, g);
  const tris = el('g', { class: 'sy-tris' }, g);
  DOWN.forEach((t, i) => el('path', { d: tri(t, r), class: 'sy-line sy-down', style: `--i:${i}` }, tris));
  UP.forEach((t, i) => el('path', { d: tri(t, r), class: 'sy-line sy-up', style: `--i:${i + 5}` }, tris));
  el('circle', { r: r * BINDU_R * 0.55, class: 'sy-bindu' }, g);
  return { group: g, rings };
}
