// The Wheel of Life (samsara chakra): one life as the dharma texts lay it out. Sixteen rites of passage on the rim,
// four stages of life in the band, four aims of life at the hub, and the two roads that open at death.
// Every claim and its source is listed in docs/samsara-chakras-facts.md.

import { Lens } from './lens.js';
import { pt, seg, radial } from './kalachakra.js';
import { esc } from './ui.js';

const D = (deg) => (deg * Math.PI) / 180;

// The sixteen samskaras most often listed (the Grihya Sutras count from about a dozen to forty).
const SAMSKARAS = [
  { key: 'garbhadhana', name: 'Garbhadhana', native: 'गर्भाधान', gloss: 'placing the seed', at: 8, when: 'Before conception', text: 'A rite and prayer for the conception of a child.' },
  { key: 'pumsavana', name: 'Pumsavana', native: 'पुंसवन', gloss: 'bringing forth a male', at: 18, when: 'Early in pregnancy', text: 'A rite for the unborn child. As its name says, it was traditionally a prayer for a son.' },
  { key: 'simantonnayana', name: 'Simantonnayana', native: 'सीमन्तोन्नयन', gloss: 'parting of the hair', at: 28, when: 'Later in pregnancy', text: 'The husband parts his wife\'s hair, a blessing for the mother and the child she carries.' },
  { key: 'jatakarma', name: 'Jatakarma', native: 'जातकर्म', gloss: 'the birth rite', at: 42, when: 'At birth', text: 'The newborn is welcomed. In the Grihya Sutras the father touches honey and ghee to its lips and whispers blessings.' },
  { key: 'namakarana', name: 'Namakarana', native: 'नामकरण', gloss: 'naming', at: 52, when: 'Commonly the tenth or twelfth day', text: 'The child is given its name.' },
  { key: 'nishkramana', name: 'Nishkramana', native: 'निष्क्रमण', gloss: 'going out', at: 62, when: 'Around the fourth month', text: 'The baby\'s first outing from the house, traditionally to be shown the sun.' },
  { key: 'annaprashana', name: 'Annaprashana', native: 'अन्नप्राशन', gloss: 'feeding grain', at: 72, when: 'Around the sixth month', text: 'The first taste of solid food, usually rice.' },
  { key: 'chudakarana', name: 'Chudakarana', native: 'चूडाकरण', gloss: 'tonsure', at: 82, when: 'The first or third year', text: 'The first cutting of the hair, today often called mundan.' },
  { key: 'karnavedha', name: 'Karnavedha', native: 'कर्णवेध', gloss: 'piercing the ears', at: 92, when: 'Early childhood', text: 'The piercing of the child\'s ears.' },
  { key: 'vidyarambha', name: 'Vidyarambha', native: 'विद्यारम्भ', gloss: 'beginning of learning', at: 104, when: 'Around the fifth year', text: 'The child writes the letters of the alphabet for the first time.' },
  { key: 'upanayana', name: 'Upanayana', native: 'उपनयन', gloss: 'leading near', at: 128, when: 'Boyhood, the age varying by varna', text: 'The child is led to a teacher and invested with the sacred thread. It is counted a second birth, the origin of the word dvija, "twice-born".' },
  { key: 'vedarambha', name: 'Vedarambha', native: 'वेदारम्भ', gloss: 'beginning the Veda', at: 142, when: 'After upanayana', text: 'Study of the Veda begins under the teacher.' },
  { key: 'keshanta', name: 'Keshanta', native: 'केशान्त', gloss: 'cutting the beard', at: 156, when: 'About the sixteenth year', text: 'The first shave, as the student comes of age.' },
  { key: 'samavartana', name: 'Samavartana', native: 'समावर्तन', gloss: 'returning', at: 170, when: 'The end of studies', text: 'A ritual bath marks the end of study and the return home.' },
  { key: 'vivaha', name: 'Vivaha', native: 'विवाह', gloss: 'marriage', at: 192, when: 'Adulthood', text: 'Bride and groom take seven steps together (saptapadi) beside the sacred fire, and the householder\'s life begins.' },
  { key: 'antyeshti', name: 'Antyeshti', native: 'अन्त्येष्टि', gloss: 'the last sacrifice', at: 324, when: 'At death', text: 'The body is cremated: offered to the fire as a final sacrifice.' },
];

// Life stages around the band (degrees). Childhood is not an ashrama, but it is where the rim begins.
const BAND = [
  { key: 'childhood', name: 'Childhood', a0: 2, a1: 116 },
  { key: 'brahmacharya', name: 'Student', a0: 120, a1: 178 },
  { key: 'grihastha', name: 'Householder', a0: 182, a1: 246 },
  { key: 'vanaprastha', name: 'Forest-dweller', a0: 250, a1: 284 },
  { key: 'sannyasa', name: 'Renunciant', a0: 288, a1: 318 },
];
const AIMS = [
  { key: 'dharma', name: 'Dharma', at: 45 }, { key: 'artha', name: 'Artha', at: 135 },
  { key: 'kama', name: 'Kama', at: 225 }, { key: 'moksha', name: 'Moksha', at: 315 },
];

const SRC_SAMSKARA = 'R. B. Pandey, Hindu Samskaras (1949); the Grihya Sutras';
const SRC_ASHRAMA = 'Manusmriti chs. 2 to 6; Patrick Olivelle, The Ashrama System (1993)';
const SRC_ROADS = 'Chandogya Upanishad 5.10; Brihadaranyaka Upanishad 6.2.15 to 16; Bhagavad Gita 8.24 to 25';

export class Samsara extends Lens {
  constructor(app, graph, opts) {
    super(app, graph, { title: 'Wheel of Life', sub: 'Samsara: one life, and the roads beyond it', ...opts });
    this.note = 'Rites and customs vary by region, community and text. This wheel follows the classical Sanskrit sources.';
    this.controls.innerHTML = `<button class="btn ghost" data-act="prev" aria-label="Previous">‹ Back</button><button class="btn gold" data-act="tour">Walk a life</button><button class="btn ghost" data-act="next" aria-label="Next">Next ›</button>`;
    this.buildParts();
  }

  buildParts() {
    const L = (id, label) => this.link(id, label);
    const parts = {
      overview: { eyebrow: 'Samsara', title: 'The wheel of life', native: 'संसार', src: 'Brihadaranyaka Upanishad 4.4.5; Katha Upanishad 1.1',
        body: () => `<p>${L('samsara', 'Samsara')}, "wandering on", is the round of birth, death and rebirth. "As one acts, so one becomes," says the Brihadaranyaka Upanishad: each life is shaped by the ${L('karma', 'karma')} of the last.</p>
          <p>This wheel follows one life as the dharma texts lay it out: sixteen rites of passage on the rim, the stages of life in the band, four aims at the hub, and the two roads that open at death.</p>
          <p class="kc-here">In the Katha Upanishad the boy ${L('nachiketa', 'Nachiketa')} asks ${L('yama', 'Yama')}, lord of death, what lies beyond. Tap any part of the wheel, or walk a life from start to end.</p>` },
      childhood: { eyebrow: 'Before and after birth', title: 'Childhood', src: SRC_SAMSKARA,
        body: () => `<p>Ten of the sixteen rites fall before a child begins formal study: three before birth and seven in the first years. They mark conception, birth, naming, the first outing, first food, first haircut, the piercing of the ears and the first letters.</p>` },
      brahmacharya: { eyebrow: 'Ashrama 1', title: 'The student', native: 'ब्रह्मचर्य', src: SRC_ASHRAMA,
        body: () => `<p>Brahmacharya: the student lives with a teacher, studies the Veda and keeps celibacy.</p>
          <p>In the earliest texts the four ashramas were alternative paths, chosen for life. Only later were they read as stages to pass through in order, as drawn here.</p>` },
      grihastha: { eyebrow: 'Ashrama 2', title: 'The householder', native: 'गृहस्थ', src: SRC_ASHRAMA,
        body: () => `<p>Grihastha: the householder marries, works, raises a family and performs the daily rites. The Manusmriti praises this stage above the others, because the householder supports all the rest.</p>` },
      vanaprastha: { eyebrow: 'Ashrama 3', title: 'The forest-dweller', native: 'वानप्रस्थ', src: SRC_ASHRAMA,
        body: () => `<p>Vanaprastha: when he sees his grandchildren, says the Manusmriti, the householder may withdraw to the forest, with his wife or alone, to a life of simplicity and austerity.</p>` },
      sannyasa: { eyebrow: 'Ashrama 4', title: 'The renunciant', native: 'संन्यास', src: SRC_ASHRAMA,
        body: () => `<p>Sannyasa: the renunciant gives up home, possessions and ritual fire, and wanders, seeking only liberation.</p>` },
      pitriyana: { eyebrow: 'The first road', title: 'Path of the ancestors', native: 'पितृयान', src: SRC_ROADS,
        body: () => `<p>Those who lived by sacrifice and good works pass into the smoke, the night, the dark half of the month and the sun's southern course. They reach the world of the ancestors and the moon, then return as rain, become food and seed, and are born again.</p>
          <p>"Those whose conduct here has been pleasant," says the Chandogya Upanishad, "will quickly enter a pleasant womb."</p>` },
      devayana: { eyebrow: 'The second road', title: 'Path of the gods', native: 'देवयान', src: SRC_ROADS,
        body: () => `<p>Those who know, and who worship with faith in the forest, pass into the flame, the day, the bright half of the month and the sun's northern course, and on to ${L('brahman', 'Brahman')}.</p>
          <p>From there, the Upanishads say, there is no return. The Gita names the same two roads, light and dark: by one a person goes and does not come back, by the other returns.</p>` },
      atman: { eyebrow: 'At the hub', title: 'The self that travels', native: 'आत्मन्', src: 'Bhagavad Gita 2.22',
        body: () => `<p>"As a person casts off worn-out clothes and puts on new ones, so the embodied self casts off worn-out bodies and enters others that are new." The Gita's image for the ${L('atman', 'atman')}, which turns with the wheel while remaining itself.</p>` },
      dharma: { eyebrow: 'Aim of life 1', title: 'Dharma', native: 'धर्म', src: 'Purushartha (Wikipedia) and the sources it cites',
        body: () => `<p>${L('dharma', 'Dharma')}: right conduct, duty and the order that holds life together. The other aims are to be pursued within it.</p>` },
      artha: { eyebrow: 'Aim of life 2', title: 'Artha', native: 'अर्थ', src: 'Purushartha (Wikipedia) and the sources it cites',
        body: () => `<p>Artha: wealth, livelihood and the means of a good life, pursued in keeping with dharma.</p>` },
      kama: { eyebrow: 'Aim of life 3', title: 'Kama', native: 'काम', src: 'Purushartha (Wikipedia) and the sources it cites',
        body: () => `<p>Kama: love, pleasure and the enjoyment of beauty, also pursued in keeping with dharma.</p>` },
      moksha: { eyebrow: 'Aim of life 4', title: 'Moksha', native: 'मोक्ष', src: 'Purushartha (Wikipedia) and the sources it cites',
        body: () => `<p>${L('moksha', 'Moksha')}: liberation from the wheel itself. The older lists name only the first three aims, the trivarga; moksha was added as the highest. Together they are the ${L('purusharthas', 'purusharthas')}.</p>` },
    };
    for (const s of SAMSKARAS) {
      parts[s.key] = { eyebrow: `Samskara ${SAMSKARAS.indexOf(s) + 1} of 16 · ${s.when}`, title: s.name, native: s.native, src: SRC_SAMSKARA,
        body: () => `<p><em>${esc(s.gloss)}</em>. ${esc(s.text)}</p>${s.key === 'antyeshti' ? `<p>The fire is ${this.link('agni', 'Agni')}, who carries the offering on. Then the two roads open.</p>` : ''}` };
    }
    this.parts = parts;
    const sk = (keys) => keys.split(' ');
    this.order = ['overview', 'childhood', ...sk('garbhadhana pumsavana simantonnayana jatakarma namakarana nishkramana annaprashana chudakarana karnavedha vidyarambha'),
      'brahmacharya', ...sk('upanayana vedarambha keshanta samavartana'), 'grihastha', 'vivaha', 'vanaprastha', 'sannyasa', 'antyeshti',
      'pitriyana', 'devayana', 'atman', 'dharma', 'artha', 'kama', 'moksha'];
  }

  draw() {
    let s = '<circle class="sm-rim" r="290" />';
    for (const b of BAND) {
      s += `<path class="sm-band ${b.key === 'childhood' ? 'child' : ''}" data-part="${b.key}" tabindex="0" role="button" aria-label="${b.name}" d="${seg(212, 262, D(b.a0), D(b.a1))}"><title>${b.name}</title></path>`;
      // the name runs along the band, reversed on the lower half so it never reads upside down
      const mid = (b.a0 + b.a1) / 2, flip = mid > 90 && mid < 270, r = flip ? 244 : 230;
      const [sx, sy] = pt(r, D(flip ? b.a1 : b.a0)), [ex, ey] = pt(r, D(flip ? b.a0 : b.a1));
      s += `<path id="sm-lab-${b.key}" d="M${sx} ${sy}A${r} ${r} 0 0 ${flip ? 0 : 1} ${ex} ${ey}" fill="none" stroke="none" />`;
      s += `<text class="sm-bandlab"><textPath href="#sm-lab-${b.key}" startOffset="50%" text-anchor="middle">${b.name}</textPath></text>`;
    }
    // the threshold between lives
    s += `<path class="sm-gap" d="${seg(212, 262, D(330), D(358))}" />`;
    for (const k of SAMSKARAS) {
      const [x, y] = pt(290, D(k.at));
      s += `<g class="sm-bead" data-part="${k.key}" tabindex="0" role="button" aria-label="${k.name}"><circle cx="${x}" cy="${y}" r="9" /><circle class="hit" cx="${x}" cy="${y}" r="16" /><title>${k.name}: ${k.gloss}</title></g>`;
      s += radial(312, D(k.at), k.name, 'kc-lab sm-beadlab');
    }
    // the hub: atman and the four aims
    for (const a of AIMS) {
      const [x1, y1] = pt(40, D(a.at)), [x2, y2] = pt(150, D(a.at)), [lx, ly] = pt(102, D(a.at) + (a.at > 180 ? 0.32 : -0.32));
      s += `<line class="sm-spoke ${a.key}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" />`;
      s += `<g class="sm-aim" data-part="${a.key}" tabindex="0" role="button" aria-label="${a.name}"><text x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="middle">${a.name}</text><circle class="hit" cx="${lx}" cy="${ly}" r="30" /></g>`;
    }
    s += `<g class="sm-hub" data-part="atman" tabindex="0" role="button" aria-label="Atman"><circle r="40" /><text y="2" text-anchor="middle" dominant-baseline="middle">Atman</text></g>`;
    // death, and the two roads
    const death = pt(276, D(324)), moon = pt(168, D(341)), start = pt(276, D(4));
    s += `<path class="sm-road pitri" data-part="pitriyana" d="M${death[0]} ${death[1]} Q${pt(120, D(338)).join(' ')} ${start[0]} ${start[1]}" />`;
    s += `<path class="sm-road-hit" data-part="pitriyana" d="M${death[0]} ${death[1]} Q${pt(120, D(338)).join(' ')} ${start[0]} ${start[1]}"><title>Path of the ancestors</title></path>`;
    s += `<g class="sm-moon" data-part="pitriyana"><path d="M${moon[0] + 8} ${moon[1] - 14}a16 16 0 1 0 0 28a12 12 0 1 1 0 -28z" /></g>`;
    const sun = [-262, -418];
    const dev = `M${death[0]} ${death[1]} C${death[0] - 110} ${death[1] - 10} ${sun[0] - 20} ${sun[1] + 120} ${sun[0]} ${sun[1] + 22}`;
    s += `<path class="sm-road deva" data-part="devayana" d="${dev}" /><path class="sm-road-hit" data-part="devayana" d="${dev}"><title>Path of the gods</title></path>`;
    s += `<g class="sm-sun" data-part="devayana" tabindex="0" role="button" aria-label="Path of the gods"><circle cx="${sun[0]}" cy="${sun[1]}" r="14" />${Array.from({ length: 12 }, (_, k) => { const a = (k * Math.PI) / 6; return `<line x1="${sun[0] + Math.cos(a) * 20}" y1="${sun[1] + Math.sin(a) * 20}" x2="${sun[0] + Math.cos(a) * 28}" y2="${sun[1] + Math.sin(a) * 28}" />`; }).join('')}</g>`;
    s += `<text class="sm-roadlab deva" x="${sun[0] + 40}" y="${sun[1] + 5}">Path of the gods: to Brahman</text>`;
    s += `<text class="sm-roadlab pitri" x="${moon[0] - 10}" y="${moon[1] + 44}" text-anchor="middle">Path of the ancestors: rebirth</text>`;
    // a traveller going round, and back through the moon
    const r = 237, a0 = pt(r, D(1)), a1 = pt(r, D(323));
    s += `<path id="sm-orbit" class="sm-orbit" d="M${a0[0]} ${a0[1]} A${r} ${r} 0 1 1 ${a1[0]} ${a1[1]} Q${pt(110, D(338)).join(' ')} ${a0[0]} ${a0[1]}" />`;
    s += `<circle class="sm-jiva" r="6"><animateMotion dur="36s" repeatCount="indefinite" rotate="auto"><mpath href="#sm-orbit" /></animateMotion></circle>`;
    this.g.innerHTML = s;
  }

  action(act) {
    if (act === 'prev') this.step(-1);
    if (act === 'next') this.step(1);
    if (act === 'tour') this.tour ? this.stopTour() : this.startTour();
  }

  startTour() {
    const tb = this.$('[data-act="tour"]');
    if (this.order.indexOf(this.current) >= this.order.length - 1) this.show(this.order[0]);
    this.tour = setInterval(() => {
      const k = this.order.indexOf(this.current) + 1;
      if (k >= this.order.length) { this.stopTour(); return; }
      this.show(this.order[k]);
    }, 5200);
    tb.textContent = 'Pause';
  }

  stopTour() {
    if (!this.tour) return;
    clearInterval(this.tour);
    this.tour = null;
    this.$('[data-act="tour"]').textContent = 'Walk a life';
  }
}
