// The eternal Shiva behind the star: a seated yogi drawn as a constellation, his heart at the centre of the star.
// Coordinates are in the star's own units (the five points sit on a circle of radius 300).
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent?.append(e); return e; };
const mirror = (d) => d.replace(/(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g, (m, x, y) => `${-x} ${y}`);

// One side of the body (the viewer's left); the right side is its mirror image.
const SIDE = [
  'M-46 -586 C-60 -566 -120 -552 -200 -540 C-280 -528 -330 -505 -350 -455',          // neck to shoulder
  'M-350 -455 C-372 -390 -380 -270 -396 -150 C-410 -40 -470 120 -545 262',              // outer arm to the knee
  'M-286 -430 C-300 -320 -316 -190 -334 -80 C-356 40 -410 170 -478 270',                // inner arm
  'M-286 -430 C-272 -300 -246 -80 -226 112',                                          // flank
  'M-226 112 C-380 150 -640 220 -700 320 C-728 392 -660 452 -520 470 L0 470',          // folded leg
  'M-210 -330 C-150 -300 -70 -300 -10 -330',                                         // chest
  'M-74 -700 C-122 -650 -148 -600 -176 -536 M-60 -726 C-108 -690 -126 -640 -134 -560 M-84 -664 C-116 -610 -128 -580 -150 -520', // falling locks
];
const FACE = [
  'M0 -804 C52 -804 92 -760 92 -690 C92 -628 54 -582 0 -582 C-54 -582 -92 -628 -92 -690 C-92 -760 -52 -804 0 -804 Z', // head
  'M-76 -778 C-112 -850 -64 -940 0 -946 C64 -940 112 -850 76 -778',                                                       // jata, the piled hair
  'M-56 -840 C-20 -820 20 -820 56 -840 M-66 -880 C-24 -860 24 -860 66 -880 M-44 -914 C-14 -900 14 -900 44 -914',           // knots in the hair
  'M-62 -694 Q-38 -680 -14 -694 M62 -694 Q38 -680 14 -694',                                                               // closed eyes
  'M-46 -756 L46 -756 M-50 -744 L50 -744 M-46 -732 L46 -732',                                                             // tripundra, three lines of ash
  'M-16 -628 Q0 -620 16 -628',                                                                                          // mouth
  'M-46 -586 L-50 -548 M46 -586 L50 -548',                                                                              // neck
];
const THIRD_EYE = 'M0 -778 C9 -768 9 -756 0 -746 C-9 -756 -9 -768 0 -778 Z';
const MOON = 'M-104 -896 A40 40 0 1 0 -46 -842 A31 31 0 1 1 -104 -896 Z';
const GANGA = 'M18 -944 C44 -990 92 -972 108 -1022 C124 -1070 172 -1060 188 -1110';
const SERPENT = 'M-120 -540 C-70 -500 70 -500 118 -536 C150 -560 160 -604 140 -636';
const HOOD = 'M140 -636 C120 -650 118 -678 140 -690 C162 -678 160 -650 140 -636 Z';
const MALA = 'M-118 -524 C-110 -380 -60 -190 0 -160 C60 -190 110 -380 118 -524';
const SHINS = ['M-560 332 C-300 262 200 262 430 330', 'M560 366 C300 304 -200 304 -430 372'];
const TRIDENT = 'M680 470 L680 -770 M680 -770 L680 -930 M680 -790 C622 -790 614 -846 628 -906 M680 -790 C738 -790 746 -846 732 -906';
const DAMARU = 'M654 -742 L706 -742 L654 -690 L706 -690 Z';
const SEAT = Array.from({ length: 10 }, (_, i) => { const x = -700 + i * 140; return `M${x} 520 C${x + 18} 474 ${x + 122} 474 ${x + 140} 520`; }).join(' ');

// A rough closed outline of the whole figure: the cosmic dust is scattered inside it.
const SILHOUETTE = 'M0 -946 C64 -940 112 -850 76 -778 C92 -740 92 -640 46 -586 C120 -552 300 -530 350 -455 C380 -300 400 -120 470 60 C520 160 620 230 700 320 C728 392 660 452 520 470 L-520 470 C-660 452 -728 392 -700 320 C-620 230 -520 160 -470 60 C-400 -120 -380 -300 -350 -455 C-300 -530 -120 -552 -46 -586 C-92 -640 -92 -740 -76 -778 C-112 -850 -64 -940 0 -946 Z';

// Bright points: a constellation traced on the figure.
const STARS = [[0, -946], [0, -762], [-104, -870], [-350, -455], [350, -455], [-545, 262], [545, 262], [-700, 320], [700, 320], [0, -160], [680, -930], [188, -1110], [140, -664]];

export function drawShiva(parent) {
  const g = el('g', { class: 'shiva-fig', 'aria-hidden': 'true' }, parent);
  const defs = el('defs', {}, g);
  const lg = el('linearGradient', { id: 'figstroke', x1: 0, y1: -1000, x2: 0, y2: 520, gradientUnits: 'userSpaceOnUse' }, defs);
  el('stop', { offset: 0, 'stop-color': '#c9a6ff' }, lg); el('stop', { offset: 0.45, 'stop-color': '#8fb8ff' }, lg); el('stop', { offset: 1, 'stop-color': '#d9b26a' }, lg);
  const rg = el('radialGradient', { id: 'figneb', cx: 0, cy: -300, r: 900, gradientUnits: 'userSpaceOnUse' }, defs);
  el('stop', { offset: 0, 'stop-color': 'rgba(111,159,216,0.20)' }, rg); el('stop', { offset: 0.55, 'stop-color': 'rgba(120,90,200,0.10)' }, rg); el('stop', { offset: 1, 'stop-color': 'rgba(5,6,13,0)' }, rg);
  const blur = el('filter', { id: 'figglow', x: '-20%', y: '-20%', width: '140%', height: '140%' }, defs);
  el('feGaussianBlur', { stdDeviation: 5, result: 'b' }, blur);
  const fm = el('feMerge', {}, blur); el('feMergeNode', { in: 'b' }, fm); el('feMergeNode', { in: 'SourceGraphic' }, fm);

  el('ellipse', { cx: 0, cy: -260, rx: 900, ry: 880, fill: 'url(#figneb)', class: 'fig-aura' }, g);
  const sil = el('path', { d: SILHOUETTE, class: 'fig-body' }, g);
  const dust = el('g', { class: 'fig-dust' }, g);
  const lines = el('g', { class: 'fig-lines', filter: 'url(#figglow)' }, g);
  const stroke = (d, cls = '') => el('path', { d, class: 'fig-line ' + cls }, lines);
  for (const d of SIDE) { stroke(d); stroke(mirror(d)); }
  for (const d of FACE) stroke(d);
  for (const d of SHINS) stroke(d);
  stroke(SERPENT, 'serpent'); stroke(HOOD, 'serpent');
  stroke(MALA, 'mala');
  stroke(MOON, 'moon'); stroke(GANGA, 'ganga');
  stroke(TRIDENT); stroke(DAMARU);
  stroke(SEAT, 'seat');
  el('circle', { cx: -545, cy: 268, r: 24, class: 'fig-line' }, lines); el('circle', { cx: 545, cy: 268, r: 24, class: 'fig-line' }, lines); // hands in mudra on the knees
  el('path', { d: THIRD_EYE, class: 'fig-eye' }, g);
  for (const [x, y] of STARS) el('circle', { cx: x, cy: y, r: 5, class: 'fig-star' }, g);

  // Scatter dust inside the silhouette once the path is in the document.
  requestAnimationFrame(() => {
    if (!sil.isPointInFill) return;
    let made = 0, tries = 0;
    while (made < 340 && tries < 6000) {
      tries++;
      const x = -760 + Math.random() * 1520, y = -960 + Math.random() * 1440;
      let inside = false;
      try { inside = sil.isPointInFill(new DOMPoint(x, y)); } catch (e) { return; }
      if (!inside) continue;
      const c = el('circle', { cx: x.toFixed(0), cy: y.toFixed(0), r: (0.8 + Math.random() * 2).toFixed(1), class: 'fig-mote' + (made % 9 === 0 ? ' tw' : '') }, dust);
      c.style.animationDelay = `${(Math.random() * 6).toFixed(2)}s`;
      made++;
    }
  });
  return g;
}
