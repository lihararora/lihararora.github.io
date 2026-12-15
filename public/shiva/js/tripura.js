// Tripura: three flying cities that line up once, and a single arrow.
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent?.append(e); return e; };

export function mountTripura(root, data) {
  root.innerHTML = `<div class="tp-stage"></div><div class="tp-copy">
    <p class="eyebrow">${data.ref}</p><h3>${data.title}</h3>
    <div class="tale">${data.tale.map((p) => `<p>${p}</p>`).join('')}</div>
    <div class="actions"><button type="button" class="btn" id="tp-go"><svg viewBox="0 0 24 24"><path d="M4 20 20 4M14 4h6v6M4 20c-1-6 3-12 9-15"/></svg>Wait for the alignment</button><span class="status" id="tp-status"></span></div>
    <div class="meta">${data.meta}</div></div>`;
  const stage = root.querySelector('.tp-stage');
  const svg = el('svg', { viewBox: '-210 -210 420 420', role: 'img', 'aria-label': 'Three cities circling on separate orbits' }, stage);
  const defs = el('defs', {}, svg);
  const rg = el('radialGradient', { id: 'tpfire' }, defs);
  el('stop', { offset: '0', 'stop-color': '#fff6d8' }, rg); el('stop', { offset: '0.35', 'stop-color': '#ffb347' }, rg); el('stop', { offset: '1', 'stop-color': 'rgba(255,90,20,0)' }, rg);
  const cities = data.cities.map((c, i) => ({ ...c, r: 62 + i * 52, a: Math.random() * 360, w: [23, -14, 9][i] }));
  cities.forEach((c) => el('circle', { class: 'tp-orbit', r: c.r }, svg));
  const line = el('line', { class: 'tp-line', x1: 0, y1: 178, x2: 0, y2: -200 }, svg);
  // Shiva with the bow at the foot of the stage
  const bow = el('g', { transform: 'translate(0 192)' }, svg);
  el('path', { class: 'tp-shiva', d: 'M-26 6 Q0 -22 26 6' }, bow);
  el('line', { class: 'tp-shiva', x1: -26, y1: 6, x2: 26, y2: 6, 'stroke-dasharray': '2 3' }, bow);
  const arrow = el('line', { class: 'tp-arrow', x1: 0, y1: 186, x2: 0, y2: 186, opacity: 0 }, svg);
  const nodes = cities.map((c) => {
    const g = el('g', { class: 'tp-city' }, svg);
    const burst = el('circle', { class: 'tp-burst', r: 0 }, g);
    el('path', { d: 'M-11 6 L-11 -4 L-6 -9 L-6 -4 L0 -11 L6 -4 L6 -9 L11 -4 L11 6 Z', fill: c.color, opacity: 0.9 }, g);
    el('circle', { r: 16, fill: 'none', stroke: c.color, 'stroke-opacity': 0.35 }, g);
    const t = el('text', { y: 30 }, g); t.textContent = c.label;
    return { g, burst };
  });
  const status = root.querySelector('#tp-status'), go = root.querySelector('#tp-go');
  let mode = 'drift', last = performance.now(), t0 = 0, from = [], to = [];
  const place = () => cities.forEach((c, i) => { const r = (c.a * Math.PI) / 180; nodes[i].g.setAttribute('transform', `translate(${(c.r * Math.cos(r)).toFixed(1)} ${(c.r * Math.sin(r)).toFixed(1)})`); });
  const loop = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (mode === 'drift') cities.forEach((c) => { c.a = (c.a + c.w * dt + 360) % 360; });
    if (mode === 'align') {
      const k = Math.min(1, (now - t0) / 3200), e = 1 - Math.pow(1 - k, 3);
      cities.forEach((c, i) => { c.a = from[i] + (to[i] - from[i]) * e; });
      line.classList.toggle('near', k > 0.75);
      if (k >= 1) { mode = 'fire'; t0 = now; status.textContent = data.aligned; }
    }
    if (mode === 'fire') {
      const k = Math.min(1, (now - t0) / 700);
      arrow.setAttribute('opacity', 1); arrow.setAttribute('y2', (186 - 386 * k).toFixed(1));
      cities.forEach((c, i) => { if (186 - 386 * k < -c.r) { nodes[i].burst.setAttribute('r', Math.min(44, +nodes[i].burst.getAttribute('r') + 2.5)); nodes[i].g.style.opacity = Math.max(0.15, 1 - (now - t0) / 2200); } });
      if (now - t0 > 2600) { mode = 'ash'; status.textContent = data.after; go.lastChild.textContent = 'Raise the cities again'; go.disabled = false; }
    }
    place();
    if (root.isConnected) requestAnimationFrame(loop);
  };
  go.addEventListener('click', () => {
    if (mode === 'ash') { // reset
      cities.forEach((c, i) => { c.a = Math.random() * 360; nodes[i].g.style.opacity = 1; nodes[i].burst.setAttribute('r', 0); });
      arrow.setAttribute('opacity', 0); arrow.setAttribute('y2', 186); line.classList.remove('near');
      mode = 'drift'; status.textContent = ''; go.lastChild.textContent = 'Wait for the alignment'; return;
    }
    if (mode !== 'drift') return;
    go.disabled = true; status.textContent = data.waiting;
    from = cities.map((c) => c.a);
    to = cities.map((c, i) => { const target = 270, turns = [3, -2, 1][i]; let d = ((target - c.a) % 360 + 360) % 360; if (c.w < 0) d -= 360; return c.a + d + Math.abs(turns) * 360 * Math.sign(c.w); });
    mode = 'align'; t0 = performance.now();
  });
  place(); requestAnimationFrame(loop);
}
