// The Goddess behind the Sri Yantra: a seated, four-armed Devi drawn as a constellation, in the same frame as
// /shiva/js/figure.js (her heart at 0,0; the yantra's radius about 300), so the two can join as Ardhanarishvara.
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent?.append(e); return e; };
const mirror = (d) => d.replace(/(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g, (m, x, y) => `${-x} ${y}`);

// Paths drawn on the viewer's left and mirrored to the right.
const SIDE = [
  'M-42 -586 C-56 -566 -110 -552 -180 -540 C-250 -528 -295 -505 -312 -455',          // neck to shoulder
  'M-312 -455 C-332 -390 -342 -270 -356 -150 C-370 -40 -430 120 -505 262',              // lower arm to the knee
  'M-258 -430 C-270 -320 -286 -190 -302 -80 C-322 40 -372 170 -440 270',                // inner arm
  'M-258 -430 C-244 -330 -210 -120 -200 112',                                          // waist
  'M-200 112 C-360 150 -620 220 -680 320 C-708 392 -640 452 -500 470 L0 470',          // folded leg in the sari
  'M-196 -372 C-160 -318 -96 -316 -58 -352',                                           // bust
  'M-80 -716 C-150 -650 -196 -520 -232 -300 M-66 -742 C-128 -690 -160 -600 -176 -470',  // long hair falling behind
  'M-318 -470 C-360 -500 -400 -530 -424 -572 C-440 -610 -446 -660 -446 -706',          // the raised arm: shoulder, elbow, hand
  'M-286 -500 C-330 -520 -370 -548 -392 -584 C-408 -620 -414 -664 -416 -706',
  'M-452 -706 C-450 -722 -410 -722 -410 -706',                                         // the raised hand
  'M-60 120 C-66 240 -74 360 -84 462 M-130 116 C-160 240 -200 360 -250 466',           // sari pleats
];
const HEAD = 'M0 -800 C48 -800 84 -758 84 -690 C84 -630 50 -584 0 -584 C-50 -584 -84 -630 -84 -690 C-84 -758 -48 -800 0 -800 Z';
const CROWN = 'M-80 -770 L-70 -834 L-52 -884 L-30 -934 L0 -990 L30 -934 L52 -884 L70 -834 L80 -770';
const CROWN_TIERS = 'M-70 -834 Q0 -818 70 -834 M-52 -884 Q0 -870 52 -884 M-30 -934 Q0 -924 30 -934';
const FACE = [
  'M-58 -692 C-46 -704 -26 -704 -14 -692 C-26 -684 -46 -684 -58 -692 Z M58 -692 C46 -704 26 -704 14 -692 C26 -684 46 -684 58 -692 Z', // open eyes
  'M-62 -716 Q-38 -730 -14 -718 M62 -716 Q38 -730 14 -718',  // brows
  'M-14 -626 Q0 -616 14 -626 Q0 -632 -14 -626',               // lips
  'M-42 -586 L-46 -548 M42 -586 L46 -548',                    // neck
];
const NECKLACES = 'M-90 -556 C-60 -470 60 -470 90 -556 M-128 -544 C-94 -400 94 -400 128 -544';
const PALLU = 'M-150 -520 C-60 -380 80 -200 200 60';        // the end of the sari, over one shoulder
const GIRDLE = 'M-200 104 C-100 128 100 128 200 104';
const MOON = 'M-52 -952 A22 22 0 1 0 -18 -924 A17 17 0 1 1 -52 -952 Z';
// Lalita's four attributes: goad (left raised hand), noose (right raised hand), sugarcane bow and flower arrows (lower hands).
const GOAD = 'M-431 -716 L-431 -822 M-431 -822 C-459 -822 -469 -800 -459 -782';
const NOOSE = 'M431 -716 L431 -764 M431 -764 C399 -764 395 -824 431 -830 C467 -824 463 -764 431 -764';
const BOW = 'M-505 262 C-560 160 -560 40 -505 -60 M-505 262 L-505 -60';
const ARROWS = 'M505 262 L560 120 M505 262 L578 140 M505 262 L540 110 M560 120 l-6 -14 l14 4 M578 140 l-4 -14 l12 6 M540 110 l-8 -12 l14 2';
const SEAT = Array.from({ length: 10 }, (_, i) => { const x = -700 + i * 140; return `M${x} 520 C${x + 18} 474 ${x + 122} 474 ${x + 140} 520`; }).join(' ');

const SILHOUETTE = 'M0 -990 L30 -934 L52 -884 L70 -834 L80 -770 C88 -740 86 -640 42 -586 C110 -552 270 -530 312 -455 C340 -300 360 -120 420 60 C470 160 590 230 680 320 C708 392 640 452 500 470 L-500 470 C-640 452 -708 392 -680 320 C-590 230 -470 160 -420 60 C-360 -120 -340 -300 -312 -455 C-270 -530 -110 -552 -42 -586 C-86 -640 -88 -740 -80 -770 L-70 -834 L-52 -884 L-30 -934 Z';
const STARS = [[0, -990], [0, -740], [-35, -938], [-312, -455], [312, -455], [-431, -822], [431, -830], [-505, 262], [505, 262], [-680, 320], [680, 320], [0, -420]];

export function drawDevi(parent, { id = 'devi' } = {}) {
  const g = el('g', { class: 'devi-fig', 'aria-hidden': 'true' }, parent);
  const defs = el('defs', {}, g);
  const lg = el('linearGradient', { id: `${id}-stroke`, x1: 0, y1: -1000, x2: 0, y2: 520, gradientUnits: 'userSpaceOnUse' }, defs);
  el('stop', { offset: 0, 'stop-color': '#ffd38a' }, lg); el('stop', { offset: 0.45, 'stop-color': '#f08fb0' }, lg); el('stop', { offset: 1, 'stop-color': '#c9a6ff' }, lg);
  const rg = el('radialGradient', { id: `${id}-neb`, cx: 0, cy: -300, r: 900, gradientUnits: 'userSpaceOnUse' }, defs);
  el('stop', { offset: 0, 'stop-color': 'rgba(240,120,150,0.20)' }, rg); el('stop', { offset: 0.55, 'stop-color': 'rgba(150,70,160,0.10)' }, rg); el('stop', { offset: 1, 'stop-color': 'rgba(5,6,13,0)' }, rg);
  const blur = el('filter', { id: `${id}-glow`, x: '-20%', y: '-20%', width: '140%', height: '140%' }, defs);
  el('feGaussianBlur', { stdDeviation: 5, result: 'b' }, blur);
  const fm = el('feMerge', {}, blur); el('feMergeNode', { in: 'b' }, fm); el('feMergeNode', { in: 'SourceGraphic' }, fm);

  el('ellipse', { cx: 0, cy: -260, rx: 900, ry: 880, fill: `url(#${id}-neb)`, class: 'fig-aura' }, g);
  el('circle', { cx: 0, cy: -730, r: 190, class: 'devi-halo' }, g);
  const sil = el('path', { d: SILHOUETTE, class: 'fig-body devi-body' }, g);
  const dust = el('g', { class: 'fig-dust' }, g);
  const lines = el('g', { class: 'fig-lines', filter: `url(#${id}-glow)` }, g);
  const stroke = (d, cls = '') => { const p = el('path', { d, class: 'fig-line devi-line ' + cls }, lines); p.style.stroke = `url(#${id}-stroke)`; return p; };
  for (const d of SIDE) { stroke(d); stroke(mirror(d)); }
  stroke(HEAD); stroke(CROWN); stroke(CROWN_TIERS);
  for (const d of FACE) stroke(d);
  stroke(NECKLACES, 'jewel'); stroke(PALLU); stroke(GIRDLE, 'jewel');
  stroke(MOON, 'moon'); stroke(GOAD); stroke(NOOSE); stroke(BOW, 'cane'); stroke(ARROWS, 'flower');
  stroke(SEAT, 'seat');
  el('circle', { cx: -90, cy: -650, r: 15, class: 'fig-line devi-line jewel' }, lines).style.stroke = `url(#${id}-stroke)`; // earrings
  el('circle', { cx: 90, cy: -650, r: 15, class: 'fig-line devi-line jewel' }, lines).style.stroke = `url(#${id}-stroke)`;
  el('circle', { cx: 0, cy: -742, r: 7, class: 'devi-bindi' }, g);
  for (const [x, y] of STARS) el('circle', { cx: x, cy: y, r: 5, class: 'fig-star devi-star' }, g);

  requestAnimationFrame(() => {
    if (!sil.isPointInFill) return;
    let made = 0, tries = 0;
    while (made < 340 && tries < 6000) {
      tries++;
      const x = -720 + Math.random() * 1440, y = -1000 + Math.random() * 1480;
      let inside = false;
      try { inside = sil.isPointInFill(new DOMPoint(x, y)); } catch (e) { return; }
      if (!inside) continue;
      const c = el('circle', { cx: x.toFixed(0), cy: y.toFixed(0), r: (0.8 + Math.random() * 2).toFixed(1), class: 'fig-mote devi-mote' + (made % 9 === 0 ? ' tw' : '') }, dust);
      c.style.animationDelay = `${(Math.random() * 6).toFixed(2)}s`;
      made++;
    }
  });
  return g;
}
