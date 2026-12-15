// The Sri Yantra at the Goddess's heart. Every story is a light on one of the nine enclosures, read from the
// outer square inward to the bindu. Three views of the same lights: Nine Rings, Her Texts, Follow Her.
import { drawDevi } from './devi.js';
import { drawSriYantra, RINGS } from './sriyantra.js';

const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent?.append(e); return e; };
const rad = (d) => (d * Math.PI) / 180;
const pol = (r, a) => [r * Math.cos(rad(a)), r * Math.sin(rad(a))];
export const RING_COLORS = ['#f1d597', '#ffb38a', '#ff8a8a', '#f08fb0', '#e07ad0', '#c9a6ff', '#a6b8ff', '#ffd38a', '#ff3b5c'];
const LR = 440; // radius of the lights

export function mountYantra(root, { controls, stories, texts, threads, onSelect, onRing, onHub }) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  controls.innerHTML = `
    <div class="st-modes" role="tablist" aria-label="Ways to see the yantra">
      <button type="button" role="tab" data-mode="rings" aria-selected="true">Nine Rings</button>
      <button type="button" role="tab" data-mode="texts" aria-selected="false">Her Texts</button>
      <button type="button" role="tab" data-mode="thread" aria-selected="false">Follow Her</button>
    </div>
    <div class="st-thread" hidden>
      <div class="st-threads">${threads.map((t, i) => `<button type="button" class="chip${i ? '' : ' on'}" data-thread="${t.key}">${t.name}</button>`).join('')}</div>
      <div class="st-steps"><button type="button" class="btn quiet" data-step="-1" aria-label="Previous">‹</button><button type="button" class="btn quiet" data-play>Play</button><button type="button" class="btn quiet" data-step="1" aria-label="Next">›</button><span class="st-count"></span></div>
    </div>
    <div class="st-caption" aria-live="polite"></div>`;
  root.innerHTML = '<div class="st-stage"><div class="st-tip" hidden></div></div>';
  const stage = root.querySelector('.st-stage'), tip = root.querySelector('.st-tip'), caption = controls.querySelector('.st-caption');
  const svg = el('svg', { viewBox: '-720 -1130 1440 1680', role: 'img', 'aria-label': 'The Sri Yantra at the heart of the Goddess, with every story as a light on its nine enclosures' });
  stage.prepend(svg);
  drawDevi(svg, { id: 'hero-devi' });
  const { group: yantra, rings } = drawSriYantra(svg, 145);
  yantra.classList.add('hero-yantra');

  // Nine arcs of lights around the yantra, one per enclosure, from the top going clockwise.
  const arcSpan = 360 / 9;
  const gArcs = el('g', { class: 'yv-arcs' }, svg);
  const ringNodes = RINGS.map((rg, k) => {
    const mid = -90 + k * arcSpan;
    const [x0, y0] = pol(LR + 52, mid - arcSpan / 2 + 3), [x1, y1] = pol(LR + 52, mid + arcSpan / 2 - 3);
    const g = el('g', { class: 'yv-ring', tabindex: 0, role: 'button', 'aria-label': `Enclosure ${rg.key}: ${rg.name}, ${rg.gloss}` }, gArcs);
    g.style.setProperty('--rc', RING_COLORS[k]);
    el('path', { d: `M${x0.toFixed(1)} ${y0.toFixed(1)} A${LR + 52} ${LR + 52} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`, class: 'yv-arc' }, g);
    const [nx, ny] = pol(LR + 94, mid);
    const num = el('text', { x: nx, y: ny + 15, class: 'yv-num', 'text-anchor': 'middle' }, g); num.textContent = rg.key;
    const [lx, ly] = pol(LR - 290 + 0, mid); void lx; void ly;
    g.addEventListener('click', () => onRing(rg));
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onRing(rg); } });
    return g;
  });

  // Text sectors (Her Texts view)
  const gTexts = el('g', { class: 'yv-texts' }, svg);
  const tSector = 360 / texts.length;
  texts.forEach((t, k) => {
    const a0 = -90 + k * tSector - tSector / 2 + 1.5, a1 = a0 + tSector - 3;
    const [x0, y0] = pol(520, a0), [x1, y1] = pol(520, a1);
    el('path', { d: `M${x0} ${y0} A520 520 0 0 1 ${x1} ${y1}`, class: 'st-arc', stroke: t.color }, gTexts);
    const [lx, ly] = pol(560, -90 + k * tSector);
    const tx = el('text', { x: lx, y: ly, class: 'st-booklabel', fill: t.color, 'text-anchor': Math.abs(lx) < 60 ? 'middle' : lx > 0 ? 'start' : 'end' }, gTexts);
    tx.textContent = t.short;
  });

  const gThread = el('g', { class: 'st-threadlines' }, svg);
  const gDots = el('g', { class: 'st-dots' }, svg);
  const hub = el('g', { class: 'st-hub yv-hub', tabindex: 0, role: 'button', 'aria-label': 'About the Sri Yantra' }, svg);
  el('circle', { r: 26, class: 'yv-hubhit' }, hub);
  hub.addEventListener('click', () => onHub()); hub.addEventListener('keydown', (e) => { if (e.key === 'Enter') onHub(); });

  // Positions: ring view (on its arc) and text view (rows in a sector).
  const ringPos = {}, textPos = {};
  RINGS.forEach((rg, k) => {
    const list = stories.filter((s) => s.ring === rg.key), mid = -90 + k * arcSpan;
    list.forEach((s, j) => {
      const row = j < 4 ? 0 : 1, inRow = row ? list.length - 4 : Math.min(list.length, 4), idx = row ? j - 4 : j;
      const spread = arcSpan * 0.7, a = inRow === 1 ? mid : mid - spread / 2 + (spread * idx) / (inRow - 1);
      ringPos[s.id] = pol(LR - row * 46, a);
    });
  });
  texts.forEach((t, k) => {
    const list = stories.filter((s) => s.text === t.key), per = 4, cols = Math.ceil(list.length / per), mid = -90 + k * tSector, width = tSector * 0.74;
    list.forEach((s, j) => {
      const c = Math.floor(j / per), rI = j % per;
      textPos[s.id] = pol(372 + rI * 44, cols === 1 ? mid : mid - width / 2 + (width * (c + 0.5)) / cols);
    });
  });

  const dots = new Map();
  for (const s of stories) {
    const t = texts.find((x) => x.key === s.text);
    const g = el('g', { class: 'st-dot', tabindex: 0, role: 'button', 'aria-label': s.title, 'data-id': s.id }, gDots);
    g.style.setProperty('--act', RING_COLORS[s.ring - 1]); g.style.setProperty('--book', t.color);
    el('circle', { class: 'st-light', r: 11 }, g);
    el('circle', { class: 'st-hit', r: 20 }, g);
    g.addEventListener('click', () => select(s.id, true));
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(s.id, true); } });
    g.addEventListener('pointerenter', () => showTip(g, s)); g.addEventListener('pointerleave', () => { tip.hidden = true; });
    g.addEventListener('focus', () => showTip(g, s)); g.addEventListener('blur', () => { tip.hidden = true; });
    dots.set(s.id, g);
  }
  const place = (pos) => { for (const [id, g] of dots) { const [x, y] = pos[id]; g.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; } };
  place(ringPos);

  function showTip(g, s) {
    const r = g.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    tip.innerHTML = `<b>${s.title}</b><span>${texts.find((x) => x.key === s.text).short} · ring ${s.ring}</span>`;
    tip.hidden = false; tip.style.left = `${r.left + r.width / 2 - sr.left}px`; tip.style.top = `${r.top - sr.top - 10}px`;
  }

  let mode = 'rings';
  function select(id, user) {
    for (const [k, g] of dots) g.classList.toggle('sel', k === id);
    if (user && mode === 'thread') { const i = thread.ids.indexOf(id); if (i >= 0) { step = i; drawThread(); return; } }
    const s = stories.find((x) => x.id === id); lightRing(s.ring);
    onSelect(id);
  }
  function lightRing(key) {
    rings.forEach((r, i) => r.classList.toggle('on', i + 1 === key));
    ringNodes.forEach((n, i) => n.classList.toggle('on', i + 1 === key));
  }
  function highlightRing(key) {
    lightRing(key);
    for (const [id, g] of dots) g.classList.toggle('dim', !!key && stories.find((s) => s.id === id).ring !== key);
  }

  const modeBtns = [...controls.querySelectorAll('[data-mode]')], threadBox = controls.querySelector('.st-thread');
  function setMode(m) {
    endIntro(); mode = m; stop();
    modeBtns.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.mode === m)));
    root.dataset.mode = m; threadBox.hidden = m !== 'thread'; gThread.innerHTML = '';
    for (const g of dots.values()) g.classList.remove('dim', 'cur', 'past');
    highlightRing(null);
    if (m === 'texts') { place(textPos); caption.textContent = 'The same stories, gathered by the text they come from.'; } else place(ringPos);
    if (m === 'rings') caption.textContent = 'Nine enclosures, from the outer square to the point at the centre. Tap a number, or a light.';
    if (m === 'thread') { step = 0; drawThread(); }
  }
  modeBtns.forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));

  let thread = threads[0], step = 0, timer = null;
  const playBtn = controls.querySelector('[data-play]'), count = controls.querySelector('.st-count');
  const curve = (a, b) => { const cx = ((a[0] + b[0]) / 2) * 0.55, cy = ((a[1] + b[1]) / 2) * 0.55; return `M${a[0].toFixed(1)} ${a[1].toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`; };
  function drawThread() {
    gThread.innerHTML = '';
    const ids = thread.ids;
    for (let i = 1; i <= step; i++) {
      const p = el('path', { class: 'st-seg' + (i === step ? ' new' : ''), d: curve(ringPos[ids[i - 1]], ringPos[ids[i]]), pathLength: 1 }, gThread);
      p.style.stroke = RING_COLORS[stories.find((s) => s.id === ids[i]).ring - 1];
    }
    for (const [id, g] of dots) { const k = ids.indexOf(id); g.classList.toggle('dim', k < 0); g.classList.toggle('past', k >= 0 && k < step); g.classList.toggle('cur', k === step); g.classList.toggle('sel', k === step); }
    const s = stories.find((x) => x.id === ids[step]);
    lightRing(s.ring);
    caption.innerHTML = `<span class="st-capact" style="color:${RING_COLORS[s.ring - 1]}">Ring ${s.ring} · ${RINGS[s.ring - 1].gloss}</span> ${s.title}`;
    count.textContent = `${step + 1} of ${ids.length}`;
    onSelect(s.id, { thread: true });
  }
  controls.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => { stop(); step = Math.max(0, Math.min(thread.ids.length - 1, step + +b.dataset.step)); drawThread(); }));
  controls.querySelectorAll('[data-thread]').forEach((b) => b.addEventListener('click', () => {
    stop(); thread = threads.find((t) => t.key === b.dataset.thread); step = 0;
    controls.querySelectorAll('[data-thread]').forEach((x) => x.classList.toggle('on', x === b)); drawThread();
  }));
  function stop() { clearInterval(timer); timer = null; playBtn.textContent = 'Play'; }
  playBtn.addEventListener('click', () => {
    if (timer) return stop();
    playBtn.textContent = 'Pause';
    if (step >= thread.ids.length - 1) { step = 0; drawThread(); }
    timer = setInterval(() => { if (step >= thread.ids.length - 1) return stop(); step++; drawThread(); }, 5200);
  });

  // The opening: the yantra draws itself, square to bindu, then she appears around it.
  let introTimers = [];
  const LINES = [
    'The outer square, with a gate on every side.',
    'Circles, and lotuses of sixteen petals and of eight.',
    'Four triangles of Shiva, pointing up.',
    'Five of Shakti, pointing down.',
    'At the centre, the point where they are one.',
  ];
  function endIntro() { introTimers.forEach(clearTimeout); introTimers = []; root.classList.remove('intro'); root.removeAttribute('data-step'); }
  function intro() {
    if (reduced) { caption.textContent = 'Nine enclosures, from the outer square to the point at the centre. Tap a number, or a light.'; return; }
    root.classList.add('intro');
    LINES.forEach((line, i) => introTimers.push(setTimeout(() => { root.dataset.step = String(i + 1); caption.textContent = line; }, 400 + i * 1300)));
    introTimers.push(setTimeout(() => { endIntro(); caption.textContent = 'All of it is her. Every light is a story: tap a ring number, or a light.'; }, 400 + LINES.length * 1300 + 300));
  }
  svg.addEventListener('pointerdown', () => { if (root.classList.contains('intro')) endIntro(); }, { capture: true });

  return { select, highlightRing, setMode, intro };
}
