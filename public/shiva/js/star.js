// The five-fold star: Na Ma Shi Va Ya. Every story is a light near the act where its turning point lies.
// Three views of the same lights: the five acts, the seven books, and a life thread drawn across the star.
import { drawShiva } from './figure.js';
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent?.append(e); return e; };
const rad = (d) => (d * Math.PI) / 180;
const pol = (r, a) => [r * Math.cos(rad(a)), r * Math.sin(rad(a))];
const R = 300; // radius of the five points

function shape(kind, g, color) {
  const a = { fill: 'none', stroke: color, 'stroke-width': 2.2, class: 'st-shape' };
  if (kind === 'square') el('rect', { ...a, x: -46, y: -46, width: 92, height: 92 }, g);
  if (kind === 'crescent') el('path', { ...a, d: 'M-44 -18 A48 48 0 0 0 44 -18 A40 40 0 0 1 -44 -18 Z' }, g);
  if (kind === 'triangle') el('path', { ...a, d: 'M-52 -30 L52 -30 L0 58 Z' }, g);
  if (kind === 'hexagram') { el('path', { ...a, d: 'M0 -54 L47 27 L-47 27 Z' }, g); el('path', { ...a, d: 'M0 54 L47 -27 L-47 -27 Z' }, g); }
  if (kind === 'circle') el('circle', { ...a, r: 50 }, g);
}

export function mountStar(root, { controls, acts, books, stories, threads, onSelect, onAct, onHub }) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  controls.innerHTML = `
    <div class="st-modes" role="tablist" aria-label="Ways to see the star">
      <button type="button" role="tab" data-mode="acts" aria-selected="true">Five Acts</button>
      <button type="button" role="tab" data-mode="books" aria-selected="false">Seven Books</button>
      <button type="button" role="tab" data-mode="thread" aria-selected="false">Follow a Life</button>
    </div>
    <div class="st-thread" hidden>
      <div class="st-threads">${threads.map((t, i) => `<button type="button" class="chip${i ? '' : ' on'}" data-thread="${t.key}">${t.name}</button>`).join('')}</div>
      <div class="st-steps"><button type="button" class="btn quiet" data-step="-1" aria-label="Previous">‹</button><button type="button" class="btn quiet" data-play>Play</button><button type="button" class="btn quiet" data-step="1" aria-label="Next">›</button><span class="st-count"></span></div>
    </div>
    <div class="st-caption" aria-live="polite"></div>`;
  root.innerHTML = '<div class="st-stage"><div class="st-tip" hidden></div></div>';
  const stage = root.querySelector('.st-stage'), tip = root.querySelector('.st-tip'), caption = controls.querySelector('.st-caption');
  const svg = el('svg', { viewBox: '-720 -1130 1440 1680', role: 'img', 'aria-label': 'A five-pointed star: Na, Ma, Shi, Va, Ya, with every story of the Shiva Purana as a light' });
  stage.prepend(svg);
  const defs = el('defs', {}, svg);
  const glow = el('filter', { id: 'stglow', x: '-50%', y: '-50%', width: '200%', height: '200%' }, defs);
  el('feGaussianBlur', { stdDeviation: 6, result: 'b' }, glow);
  const fm = el('feMerge', {}, glow); el('feMergeNode', { in: 'b' }, fm); el('feMergeNode', { in: 'SourceGraphic' }, fm);

  drawShiva(svg); // the eternal Shiva, seated behind the star, the star at his heart
  const pts = acts.map((a, i) => pol(R, -90 + 72 * i));
  const gRings = el('g', { class: 'st-rings' }, svg);
  el('circle', { r: R, class: 'st-ring' }, gRings);
  el('circle', { r: 470, class: 'st-ring faint' }, gRings);
  const order = [0, 2, 4, 1, 3, 0];
  const starPath = el('path', { class: 'st-star', d: 'M' + order.map((i) => pts[i].map((v) => v.toFixed(1)).join(',')).join('L'), pathLength: 1 }, gRings);
  el('path', { class: 'st-pent', d: 'M' + pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join('L') + 'Z' }, gRings);

  // Seven-book sectors (shown in book mode)
  const gBooks = el('g', { class: 'st-books' }, svg);
  const sector = 360 / books.length;
  books.forEach((b, k) => {
    const a0 = -90 + k * sector - sector / 2 + 1.5, a1 = a0 + sector - 3;
    const [x0, y0] = pol(495, a0), [x1, y1] = pol(495, a1);
    el('path', { class: 'st-arc', d: `M${x0} ${y0} A495 495 0 0 1 ${x1} ${y1}`, stroke: b.color }, gBooks);
    const [lx, ly] = pol(528, -90 + k * sector);
    const t = el('text', { x: lx, y: ly, class: 'st-booklabel', fill: b.color, 'text-anchor': Math.abs(lx) < 40 ? 'middle' : lx > 0 ? 'start' : 'end' }, gBooks);
    t.textContent = b.short;
  });

  const gThread = el('g', { class: 'st-threadlines' }, svg);
  const gDots = el('g', { class: 'st-dots' }, svg);
  const gNodes = el('g', { class: 'st-nodes' }, svg);

  // The five points
  const nodes = acts.map((a, i) => {
    const [x, y] = pts[i];
    const g = el('g', { class: 'st-node', transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})`, tabindex: 0, role: 'button', 'aria-label': `${a.name}: ${a.act}, ${a.el}` }, gNodes);
    el('circle', { r: 64, class: 'st-halo', fill: a.color }, g);
    shape(a.shape, g, a.color);
    const s = el('text', { class: 'st-syl', y: 4 }, g); s.textContent = a.syl;
    // Labels sit above the upper three points and below the lower two, clear of the lights.
    const below = i === 2 || i === 3;
    const lx = 0, ly = below ? 196 : -192, anchor = 'middle';
    const t1 = el('text', { class: 'st-act', x: lx, y: ly, 'text-anchor': anchor, fill: a.color }, g); t1.textContent = a.act;
    const t2 = el('text', { class: 'st-el', x: lx, y: ly + 28, 'text-anchor': anchor }, g); t2.textContent = `${a.name} · ${a.el} · ${a.face}`;
    g.addEventListener('click', () => onAct(a));
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onAct(a); } });
    return g;
  });

  // Hub
  const hub = el('g', { class: 'st-hub', tabindex: 0, role: 'button', 'aria-label': 'About the five syllables' }, svg);
  el('circle', { r: 86, class: 'st-hubring' }, hub);
  const h1 = el('text', { class: 'st-hubtxt', y: 6 }, hub); h1.textContent = 'नमः शिवाय';
  const h2 = el('text', { class: 'st-hubsub', y: 36 }, hub); h2.textContent = 'namah shivaya';
  hub.addEventListener('click', () => onHub()); hub.addEventListener('keydown', (e) => { if (e.key === 'Enter') onHub(); });

  // The lights: positions in act view (rings around their point) and in book view (rows in a sector).
  const actPos = {}, bookPos = {};
  for (const [i, a] of acts.entries()) {
    const list = stories.filter((s) => s.act === a.key);
    const inner = Math.min(list.length, 8), outer = list.length - inner;
    list.forEach((s, j) => {
      const ring = j < inner ? 0 : 1, n = ring ? outer : inner, k = ring ? j - inner : j;
      const r = ring ? 140 : 96, off = ring ? 180 / Math.max(n, 1) : 0;
      const ang = -90 + 72 * i + 90 + off + (360 * k) / Math.max(n, 1);
      const [dx, dy] = pol(r, ang);
      actPos[s.id] = [pts[i][0] + dx, pts[i][1] + dy];
    });
  }
  books.forEach((b, k) => {
    const list = stories.filter((s) => s.book === b.key);
    const per = 5, cols = Math.ceil(list.length / per), mid = -90 + k * sector, width = sector * 0.78;
    list.forEach((s, j) => {
      const c = Math.floor(j / per), rI = j % per;
      const r = 200 + rI * 60;
      const a = cols === 1 ? mid : mid - width / 2 + (width * (c + 0.5)) / cols;
      bookPos[s.id] = pol(r, a);
    });
  });

  const dots = new Map();
  for (const s of stories) {
    const a = acts.find((x) => x.key === s.act), b = books.find((x) => x.key === s.book);
    const g = el('g', { class: 'st-dot', tabindex: 0, role: 'button', 'aria-label': s.title, 'data-id': s.id }, gDots);
    g.style.setProperty('--act', a.color); g.style.setProperty('--book', b.color);
    if (s.twelve) for (let q = 0; q < 12; q++) { const [x, y] = pol(11, q * 30); el('circle', { class: 'st-light small', cx: x, cy: y, r: 2.6 }, g); }
    else el('circle', { class: 'st-light', r: 9 }, g);
    el('circle', { class: 'st-hit', r: 18 }, g);
    g.addEventListener('click', () => select(s.id, true));
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(s.id, true); } });
    g.addEventListener('pointerenter', () => showTip(g, s));
    g.addEventListener('pointerleave', () => { tip.hidden = true; });
    g.addEventListener('focus', () => showTip(g, s));
    g.addEventListener('blur', () => { tip.hidden = true; });
    dots.set(s.id, g);
  }
  const place = (pos) => { for (const [id, g] of dots) { const [x, y] = pos[id]; g.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; } };
  place(actPos);

  function showTip(g, s) {
    const r = g.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    const b = books.find((x) => x.key === s.book);
    tip.innerHTML = `<b>${s.title}</b><span>${b.short}</span>`;
    tip.hidden = false;
    tip.style.left = `${r.left + r.width / 2 - sr.left}px`; tip.style.top = `${r.top - sr.top - 10}px`;
  }

  let mode = 'acts', cur = null;
  function select(id, user) {
    cur = id;
    for (const [k, g] of dots) g.classList.toggle('sel', k === id);
    if (user && mode === 'thread') { const i = thread.ids.indexOf(id); if (i >= 0) { step = i; drawThread(); return; } }
    onSelect(id);
  }
  function highlightAct(key) {
    nodes.forEach((n, i) => n.classList.toggle('on', acts[i].key === key));
    for (const [id, g] of dots) g.classList.toggle('dim', !!key && stories.find((s) => s.id === id).act !== key);
  }

  // ---------------------------------------------------------------- modes
  const modeBtns = [...controls.querySelectorAll('[data-mode]')];
  const threadBox = controls.querySelector('.st-thread');
  function setMode(m) {
    endIntro();
    mode = m; stop();
    modeBtns.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.mode === m)));
    root.dataset.mode = m;
    threadBox.hidden = m !== 'thread';
    gThread.innerHTML = '';
    for (const g of dots.values()) g.classList.remove('dim', 'onthread', 'cur', 'past');
    highlightAct(null);
    if (m === 'books') { place(bookPos); caption.textContent = 'The same stories, gathered by the book they come from. All seven books are here.'; }
    else place(actPos);
    if (m === 'acts') caption.textContent = 'Tap a syllable to open its act, or a light to read its story.';
    if (m === 'thread') { step = 0; drawThread(); }
  }
  modeBtns.forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));

  // ---------------------------------------------------------------- the life thread
  let thread = threads[0], step = 0, timer = null;
  const playBtn = controls.querySelector('[data-play]'), count = controls.querySelector('.st-count');
  function curve(a, b) {
    // bend each segment slightly toward the centre, so the thread reads as a woven line
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    const cx = mx * 0.72, cy = my * 0.72;
    return `M${a[0].toFixed(1)} ${a[1].toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
  }
  function drawThread() {
    gThread.innerHTML = '';
    const ids = thread.ids;
    for (let i = 1; i <= step; i++) {
      const p = el('path', { class: 'st-seg' + (i === step ? ' new' : ''), d: curve(actPos[ids[i - 1]], actPos[ids[i]]), pathLength: 1 }, gThread);
      p.style.stroke = acts.find((a) => a.key === stories.find((s) => s.id === ids[i]).act).color;
    }
    for (const [id, g] of dots) {
      const k = ids.indexOf(id);
      g.classList.toggle('dim', k < 0); g.classList.toggle('onthread', k >= 0);
      g.classList.toggle('past', k >= 0 && k < step); g.classList.toggle('cur', k === step);
    }
    const s = stories.find((x) => x.id === ids[step]), a = acts.find((x) => x.key === s.act);
    highlightAct(null); nodes.forEach((n, i) => n.classList.toggle('on', acts[i].key === a.key));
    for (const [id, g] of dots) if (ids.indexOf(id) < 0) g.classList.add('dim');
    caption.innerHTML = `<span class="st-capact" style="color:${a.color}">${a.syl} ${a.name} · ${a.act}</span> ${s.title}`;
    count.textContent = `${step + 1} of ${ids.length}`;
    for (const [k, g] of dots) g.classList.toggle('sel', k === s.id);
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

  // ---------------------------------------------------------------- the opening: the star draws itself, syllable by syllable
  let introTimers = [];
  function endIntro() {
    introTimers.forEach(clearTimeout); introTimers = [];
    root.classList.remove('intro'); starPath.style.strokeDashoffset = 0;
    nodes.forEach((n) => n.classList.remove('dark'));
  }
  function intro() {
    if (reduced) { caption.textContent = 'Tap a syllable to open its act, or a light to read its story.'; return; }
    root.classList.add('intro');
    nodes.forEach((n) => n.classList.add('dark'));
    starPath.style.strokeDashoffset = 1;
    acts.forEach((a, i) => introTimers.push(setTimeout(() => {
      nodes[i].classList.remove('dark');
      starPath.style.strokeDashoffset = 1 - (i + 1) / 5;
      caption.innerHTML = `<span class="st-capact" style="color:${a.color}">${a.syl} ${a.name}</span> ${a.el}. ${a.line}`;
    }, 500 + i * 1150)));
    introTimers.push(setTimeout(() => { root.classList.remove('intro'); caption.textContent = 'All five acts are his. Every light is a story: tap a syllable, or a light.'; }, 500 + 5 * 1150 + 300));
  }
  svg.addEventListener('pointerdown', () => { if (root.classList.contains('intro')) endIntro(); }, { capture: true });

  return { select, highlightAct, setMode, intro, get mode() { return mode; } };
}
