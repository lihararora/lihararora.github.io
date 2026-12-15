// Wheel of the Sky: the 27 nakshatras, the Moon's mansions along its monthly path, with Dhruva at the hub and the
// Saptarishi turning around him. Tonight's Moon is placed by an approximate calculation. This is a diagram, not a
// star chart. Claims and sources: docs/sky-facts.md.

import { Lens } from './lens.js';
import { pt, seg, radial } from './kalachakra.js';
import { esc } from './ui.js';

const D = (deg) => (deg * Math.PI) / 180;
const SPAN = 360 / 27; // 13°20' per nakshatra

// name, Devanagari, gloss (only where the meaning is well established), Western stars, presiding deity [star id, label]
const NAKSHATRAS = [
  ['Ashvini', 'अश्विनी', 'of horses', 'Beta and Gamma Arietis', ['ashvins', 'the Ashvins']],
  ['Bharani', 'भरणी', 'the bearer', '35, 39 and 41 Arietis', ['yama', 'Yama']],
  ['Krittika', 'कृत्तिका', '', 'the Pleiades', ['agni', 'Agni']],
  ['Rohini', 'रोहिणी', 'the red one', 'Aldebaran', ['brahma', 'Prajapati']],
  ['Mrigashira', 'मृगशिरा', 'head of the deer', 'Lambda Orionis', [null, 'Soma']],
  ['Ardra', 'आर्द्रा', 'the moist one', 'Betelgeuse', ['rudra', 'Rudra']],
  ['Punarvasu', 'पुनर्वसु', 'good again', 'Castor and Pollux', ['aditi', 'Aditi']],
  ['Pushya', 'पुष्य', 'nourishing', 'Gamma, Delta and Theta Cancri', ['brihaspati', 'Brihaspati']],
  ['Ashlesha', 'आश्लेषा', 'the embrace', 'the head of Hydra', [null, 'the Sarpas, serpents']],
  ['Magha', 'मघा', 'the bountiful', 'Regulus', [null, 'the Pitris, ancestors']],
  ['Purva Phalguni', 'पूर्व फाल्गुनी', '', 'Delta and Theta Leonis', [null, 'Bhaga']],
  ['Uttara Phalguni', 'उत्तर फाल्गुनी', '', 'Denebola', [null, 'Aryaman']],
  ['Hasta', 'हस्त', 'the hand', 'the stars of Corvus', [null, 'Savitr']],
  ['Chitra', 'चित्रा', 'the bright one', 'Spica', ['vishvakarma', 'Tvashtr']],
  ['Svati', 'स्वाति', '', 'Arcturus', ['vayu', 'Vayu']],
  ['Vishakha', 'विशाखा', 'forked', 'Alpha and Beta Librae', ['indra', 'Indra and Agni']],
  ['Anuradha', 'अनुराधा', 'following Radha', 'Beta, Delta and Pi Scorpii', ['mitra', 'Mitra']],
  ['Jyeshtha', 'ज्येष्ठा', 'the eldest', 'Antares', ['indra', 'Indra']],
  ['Mula', 'मूल', 'the root', 'the tail of Scorpius', [null, 'Nirriti']],
  ['Purva Ashadha', 'पूर्वाषाढा', 'the former invincible', 'Delta and Epsilon Sagittarii', [null, 'the Waters']],
  ['Uttara Ashadha', 'उत्तराषाढा', 'the latter invincible', 'Zeta and Sigma Sagittarii', [null, 'the Vishvedevas']],
  ['Shravana', 'श्रवण', 'hearing', 'Altair', ['vishnu', 'Vishnu']],
  ['Dhanishtha', 'धनिष्ठा', 'most wealthy', 'the stars of Delphinus', [null, 'the Vasus']],
  ['Shatabhisha', 'शतभिषा', 'a hundred healers', 'Lambda Aquarii', ['varuna', 'Varuna']],
  ['Purva Bhadrapada', 'पूर्व भाद्रपदा', 'the former auspicious feet', 'Alpha and Beta Pegasi', [null, 'Aja Ekapad']],
  ['Uttara Bhadrapada', 'उत्तर भाद्रपदा', 'the latter auspicious feet', 'Gamma Pegasi and Alpha Andromedae', [null, 'Ahir Budhnya']],
  ['Revati', 'रेवती', 'the wealthy', 'Zeta Piscium', [null, 'Pushan']],
].map(([name, native, gloss, stars, deity], k) => ({ key: 'n' + k, k, name, native, gloss, stars, deity }));

const STORIES = {
  Krittika: (L) => `The six Krittikas nursed the infant ${L('kartikeya', 'Kartikeya')}, who takes his name from them. In the Mahabharata they are the wives of the seven rishis, all but Arundhati.`,
  Rohini: (L) => `Rohini was the daughter of ${L('daksha', 'Daksha')} whom the Moon loved best of all, the root of the story told in the overview.`,
  Shravana: () => 'Its three stars are pictured as the three footprints of Vishnu.',
};

// The Saptarishi as the seven stars of the Great Bear, in local coordinates, with the pointers aimed at Dhruva.
const DIPPER = [
  ['kratu', 'Kratu', 'Dubhe', 0, -150, 1], ['pulaha', 'Pulaha', 'Merak', 3, -206, -1], ['pulastya', 'Pulastya', 'Phecda', -66, -220, -1],
  ['atri', 'Atri', 'Megrez', -71, -168, 1], ['angiras', 'Angiras', 'Alioth', -126, -163, -1], ['vasishtha', 'Vasishtha', 'Mizar', -176, -160, 1],
  ['marichi', 'Marichi', 'Alkaid', -226, -183, -1],
];

// ---------------------------------------------------------------- tonight's Moon (main Meeus terms, about a tenth of a degree)
// Main periodic terms of the Moon's longitude (Meeus, Astronomical Algorithms, table 47.A): [D, M, M', F, 1e-6 degrees].
const MOON_TERMS = [
  [0, 0, 1, 0, 6288774], [2, 0, -1, 0, 1274027], [2, 0, 0, 0, 658314], [0, 0, 2, 0, 213618], [0, 1, 0, 0, -185116],
  [0, 0, 0, 2, -114332], [2, 0, -2, 0, 58793], [2, -1, -1, 0, 57066], [2, 0, 1, 0, 53322], [2, -1, 0, 0, 45758],
  [0, 1, -1, 0, -40923], [1, 0, 0, 0, -34720], [0, 1, 1, 0, -30383], [2, 0, 0, -2, 15327], [0, 0, 1, 2, -12528],
  [0, 0, 1, -2, 10980], [4, 0, -1, 0, 10675], [0, 0, 3, 0, 10034], [4, 0, -2, 0, 8548], [2, 1, -1, 0, -7888],
  [2, 1, 0, 0, -6766], [1, 0, -1, 0, -5163], [1, 1, 0, 0, 4987], [2, -1, 1, 0, 4036], [2, 0, 2, 0, 3994],
];
function moonTonight(date = new Date()) {
  const d = date.getTime() / 86400000 - 10957.5; // days since J2000.0
  const Lm = 218.3164477 + 13.17639648 * d, De = 297.8501921 + 12.19074912 * d, Ms = 357.5291092 + 0.98560028 * d;
  const Mm = 134.9633964 + 13.06499295 * d, F = 93.272095 + 13.22935024 * d;
  let moon = Lm;
  for (const [a, b, c, e, k] of MOON_TERMS) moon += (k / 1e6) * Math.sin(D(a * De + b * Ms + c * Mm + e * F));
  const sun = 280.46646 + 0.98564736 * d + 1.914602 * Math.sin(D(Ms)) + 0.019993 * Math.sin(D(2 * Ms));
  const years = d / 365.25, ayanamsha = 23.853 + (50.29 / 3600) * years; // Lahiri, approximately
  const sidereal = (((moon - ayanamsha) % 360) + 360) % 360;
  const elong = (((moon - sun) % 360) + 360) % 360;
  return { sidereal, index: Math.floor(sidereal / SPAN), elong, lit: (1 - Math.cos(D(elong))) / 2, waxing: elong < 180 };
}

export class Sky extends Lens {
  constructor(app, graph, opts) {
    super(app, graph, { title: 'Wheel of the Sky', sub: 'Nakshatras: the Moon\'s 27 mansions and the stars behind the stories', ...opts });
    this.note = 'A diagram of the sky, not a star chart. These are stories and names, not predictions.';
    this.controls.innerHTML = `<button class="btn ghost" data-act="prev" aria-label="Previous">‹ Back</button><button class="btn gold" data-act="moon">Tonight's Moon</button><button class="btn ghost" data-act="next" aria-label="Next">Next ›</button>`;
    this.moon = moonTonight();
    this.buildParts();
  }

  buildParts() {
    const L = (id, label) => (id ? this.link(id, label) : esc(label));
    const m = this.moon, here = NAKSHATRAS[m.index];
    const phase = m.lit < 0.04 ? 'new' : m.lit > 0.96 ? 'full' : `${m.waxing ? 'waxing' : 'waning'}, ${Math.round(m.lit * 100)}% lit`;
    const parts = {
      overview: { eyebrow: 'The nakshatras', title: 'The Moon\'s mansions', native: 'नक्षत्र', src: 'Nakshatra (Wikipedia) and the sources it cites; Shiva Purana, Rudra Samhita',
        body: () => `<p>Night by night the Moon moves against the stars, around the sky in about 27 days. The sky watchers of the Vedic age divided its path into 27 mansions, the nakshatras, each named for a star or a small group of stars. Some older lists add a 28th, Abhijit.</p>
          <p>In the Puranas they are the 27 daughters of ${L('daksha', 'Daksha')}, all married to the Moon, ${L('chandra', 'Chandra')}, who visits each in turn. He loved Rohini best, and when the others complained, Daksha cursed him to waste away. The curse was softened, so the Moon wanes and waxes again each month.</p>
          <p class="kc-here">At the hub is Dhruva, the Pole Star, with the seven rishis circling him. Tap any mansion, or find tonight's Moon.</p>` },
      dhruva: { eyebrow: 'At the hub', title: 'Dhruva, the Pole Star', native: 'ध्रुव', src: 'Vishnu Purana 1.11 to 12; Bhagavata Purana 4.8 to 9',
        body: () => `<p>The boy ${L('dhruva', 'Dhruva')}, turned away from his father's lap, did such fierce penance that Vishnu appeared to him and granted him the highest place: the fixed star around which all the others turn.</p><p>"Dhruva" means fixed, or steadfast.</p>` },
      saptarishi: { eyebrow: 'Circling the pole', title: 'The seven rishis', native: 'सप्तर्षि', src: 'Saptarishi (Wikipedia) and the sources it cites',
        body: () => `<p>The seven bright stars of the Great Bear, the Big Dipper, are the Saptarishi, the seven sages. In one common identification they are Kratu, Pulaha, ${L('pulastya', 'Pulastya')}, ${L('atri', 'Atri')}, ${L('angiras', 'Angiras')}, ${L('vasishtha', 'Vasishtha')} and ${L('marichi', 'Marichi')}. Lists of the seven differ between texts.</p>
          <p>The two stars at the end of the bowl point to Dhruva, and through the night the seven wheel around him.</p>` },
      arundhati: { eyebrow: 'Beside Vasishtha', title: 'Arundhati', native: 'अरुन्धती', src: 'Arundhati (Wikipedia) and the Grihya Sutras it cites',
        body: () => `<p>The faint star beside Mizar, called Alcor, is Arundhati, the faithful wife of ${L('vasishtha', 'Vasishtha')}, who never leaves his side.</p><p>At a traditional wedding the couple are shown Arundhati as a model of constancy.</p>` },
      moon: { eyebrow: 'Tonight', title: `The Moon is in ${here.name}`, native: here.native, src: 'calculated in your browser from the main terms of the Meeus lunar theory, with the Lahiri ayanamsha',
        body: () => `<p>By an approximate calculation the Moon tonight is in ${esc(here.name)} (${esc(here.stars)}), and it is ${esc(phase)}.</p>
          <p>Panchangas, the traditional almanacs, follow the Moon through the nakshatras to set the dates of festivals and rites. This calculation can be off near the edge of a mansion, so treat it as a guide.</p>` },
    };
    for (const n of NAKSHATRAS) {
      const story = STORIES[n.name];
      parts[n.key] = { eyebrow: `Nakshatra ${n.k + 1} of 27`, title: n.name, native: n.native, src: 'Nakshatra (Wikipedia) and the sources it cites; Taittiriya Brahmana (presiding deities)',
        body: () => `${n.gloss ? `<p><em>${esc(n.gloss)}</em>.</p>` : ''}<p>Its stars: ${esc(n.stars)}. Presiding deity: ${L(n.deity[0], n.deity[1])}.</p>
          ${story ? `<p>${story(L)}</p>` : ''}${n.k === this.moon.index ? '<p class="kc-here">The Moon is here tonight.</p>' : ''}` };
    }
    this.parts = parts;
    this.order = ['overview', 'dhruva', 'saptarishi', 'arundhati', 'moon', ...NAKSHATRAS.map((n) => n.key)];
  }

  draw() {
    const R0 = 292, R1 = 352;
    let s = `<defs><radialGradient id="sky-pole"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#9db2ff" stop-opacity="0"/></radialGradient></defs>`;
    // a scatter of faint background stars
    for (let k = 0; k < 140; k++) { const a = k * 2.3999, r = 30 + ((k * 97) % 250); s += `<circle class="sky-dust" cx="${(Math.cos(a) * r).toFixed(1)}" cy="${(Math.sin(a) * r).toFixed(1)}" r="${(0.6 + (k % 3) * 0.4).toFixed(1)}" />`; }
    s += `<circle class="sky-ecliptic" r="${(R0 + R1) / 2}" />`;
    for (const n of NAKSHATRAS) {
      const a0 = D(n.k * SPAN), a1 = D((n.k + 1) * SPAN);
      s += `<path class="sky-seg ${n.k % 2 ? 'odd' : ''} ${n.k === this.moon.index ? 'tonight' : ''}" data-part="${n.key}" tabindex="0" role="button" aria-label="${n.name}" d="${seg(R0, R1, a0 + 0.004, a1 - 0.004)}"><title>${n.name}: ${n.stars}</title></path>`;
      const [x, y] = pt((R0 + R1) / 2, (a0 + a1) / 2);
      s += `<circle class="sky-star" cx="${x}" cy="${y}" r="${n.name === 'Krittika' ? 2.2 : 3.4}" />`;
      if (n.name === 'Krittika') for (let q = 0; q < 6; q++) { const [px, py] = pt((R0 + R1) / 2 + Math.sin(q * 2.1) * 9, (a0 + a1) / 2 + Math.cos(q * 2.1) * 0.025); s += `<circle class="sky-star" cx="${px}" cy="${py}" r="1.8" />`; }
      s += radial(R1 + 14, (a0 + a1) / 2, n.name, 'kc-lab sky-lab');
    }
    // tonight's Moon on the ring
    const ma = D(this.moon.sidereal), [mx, my] = pt((R0 + R1) / 2, ma), lit = this.moon.lit, rr = 15;
    const term = Math.abs(1 - 2 * lit) * rr, sweep = this.moon.waxing ? 1 : 0;
    const litPath = lit > 0.98 ? `<circle cx="${mx}" cy="${my}" r="${rr}" />`
      : `<path d="M${mx} ${my - rr}A${rr} ${rr} 0 0 ${sweep} ${mx} ${my + rr}A${term} ${rr} 0 0 ${lit > 0.5 ? sweep : 1 - sweep} ${mx} ${my - rr}z" />`;
    s += `<g class="sky-moon" data-part="moon" tabindex="0" role="button" aria-label="Tonight's Moon"><circle class="dark" cx="${mx}" cy="${my}" r="${rr}" /><g class="lit">${litPath}</g><circle class="hit" cx="${mx}" cy="${my}" r="24" /><title>Tonight's Moon</title></g>`;
    // the pole and the seven rishis turning around it
    s += `<g class="sky-dipper" data-part="saptarishi" tabindex="0" role="button" aria-label="The seven rishis">`;
    s += `<path class="sky-figure" d="M${DIPPER.map(([, , , x, y]) => `${x} ${y}`).slice(0, 4).join('L')}Z M${DIPPER[3][3]} ${DIPPER[3][4]}L${DIPPER.slice(4).map(([, , , x, y]) => `${x} ${y}`).join('L')}" />`;
    s += `<line class="sky-pointer" x1="${DIPPER[1][3]}" y1="${DIPPER[1][4]}" x2="0" y2="-26" />`;
    for (const [, name, west, x, y, up] of DIPPER) s += `<circle class="sky-rishi" cx="${x}" cy="${y}" r="5.5" /><text class="sky-rishilab" x="${x}" y="${up > 0 ? y + 26 : y - 14}" text-anchor="middle">${name}</text><title>${name}: ${west}</title>`;
    s += `<circle class="sky-hit" cx="-110" cy="-185" r="120" /></g>`;
    s += `<g class="sky-arundhati" data-part="arundhati" tabindex="0" role="button" aria-label="Arundhati"><circle cx="${DIPPER[5][3] + 9}" cy="${DIPPER[5][4] - 12}" r="2.6" /><circle class="hit" cx="${DIPPER[5][3] + 9}" cy="${DIPPER[5][4] - 12}" r="10" /><title>Arundhati (Alcor)</title></g>`;
    s += `<g class="sky-pole" data-part="dhruva" tabindex="0" role="button" aria-label="Dhruva, the Pole Star"><circle r="34" fill="url(#sky-pole)" /><circle r="5.5" class="core" /><text y="44" text-anchor="middle">Dhruva</text></g>`;
    this.g.innerHTML = s;
  }

  action(act) {
    if (act === 'prev') this.step(-1);
    if (act === 'next') this.step(1);
    if (act === 'moon') this.show('moon');
  }
}
