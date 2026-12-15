// The twelve jyotirlingas on a map of the subcontinent (coastlines only), with a walking route.
import { LAND, LAND_BOX } from './land.js';

const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent?.append(e); return e; };
const proj = (lat, lon) => [(lon - LAND_BOX.lon0) * LAND_BOX.k * LAND_BOX.s, (LAND_BOX.lat1 - lat) * LAND_BOX.s];

export function mountYatra(mapRoot, panel, sites, renderCard) {
  const svg = el('svg', { viewBox: `0 0 ${LAND_BOX.w} ${LAND_BOX.h}`, role: 'img', 'aria-label': 'Map of the twelve jyotirlingas across India' }, mapRoot);
  const defs = el('defs', {}, svg);
  const rg = el('radialGradient', { id: 'lingaglow' }, defs);
  el('stop', { offset: '0', 'stop-color': 'rgba(255,214,140,0.9)' }, rg); el('stop', { offset: '1', 'stop-color': 'rgba(255,140,50,0)' }, rg);
  for (let lon = 65; lon <= 95; lon += 5) { const [x] = proj(0, lon); el('line', { class: 'ym-grid', x1: x, y1: 0, x2: x, y2: LAND_BOX.h }, svg); }
  for (let lat = 5; lat <= 35; lat += 5) { const [, y] = proj(lat, 0); el('line', { class: 'ym-grid', x1: 0, y1: y, x2: LAND_BOX.w, y2: y }, svg); }
  el('path', { class: 'ym-land', d: LAND }, svg);
  [['Arabian Sea', 15, 66.5], ['Bay of Bengal', 15, 88.5], ['Himalaya', 32.6, 84]].forEach(([t, lat, lon]) => { const [x, y] = proj(lat, lon); const e = el('text', { class: 'ym-sea', x, y }, svg); e.textContent = t; });

  const pts = sites.map((s) => proj(s.lat, s.lon));
  el('path', { class: 'ym-route', d: 'M' + pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join('L') }, svg);
  const walk = el('path', { class: 'ym-walk', d: '' }, svg);
  const nodes = sites.map((s, i) => {
    const [x, y] = pts[i];
    const g = el('g', { class: 'ym-site', tabindex: 0, role: 'button', 'aria-label': `${s.name}, ${s.place}` }, svg);
    el('circle', { class: 'glow', cx: x, cy: y, r: 22 }, g);
    el('circle', { class: 'core', cx: x, cy: y, r: 5 }, g);
    const left = s.label === 'l';
    const t = el('text', { x: x + (left ? -12 : 12), y: y + 5 + (s.dy || 0), 'text-anchor': left ? 'end' : 'start' }, g);
    t.textContent = s.name;
    g.addEventListener('click', () => show(i, true));
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(i, true); } });
    return g;
  });

  let cur = -1, timer = null;
  const seen = new Set();
  function show(i, user) {
    if (user) stop();
    cur = (i + sites.length) % sites.length; seen.add(cur);
    nodes.forEach((n, k) => { n.classList.toggle('on', k === cur); n.classList.toggle('seen', seen.has(k) && k !== cur); });
    walk.setAttribute('d', 'M' + pts.slice(0, cur + 1).map((p) => p.map((v) => v.toFixed(1)).join(',')).join('L'));
    const s = sites[cur];
    panel.innerHTML = '';
    const card = renderCard({ ...s, ref: `${cur + 1} of 12 · ${s.ref}`, title: s.name });
    panel.append(card);
    const ctl = document.createElement('div');
    ctl.className = 'yp-controls';
    ctl.innerHTML = `<button type="button" class="btn quiet" data-a="prev" aria-label="Previous">‹</button><button type="button" class="btn quiet" data-a="next" aria-label="Next">›</button>
      <button type="button" class="btn quiet" data-a="walk">${timer ? 'Pause the yatra' : 'Walk the yatra'}</button><span class="yp-count">${seen.size} of 12 visited</span>`;
    ctl.addEventListener('click', (e) => { const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'prev') show(cur - 1, true); if (a === 'next') show(cur + 1, true); if (a === 'walk') (timer ? stop() : start()); });
    panel.append(ctl);
    const list = document.createElement('ol');
    list.className = 'yp-list';
    list.innerHTML = sites.map((x, k) => `<li><button type="button" data-k="${k}" class="${k === cur ? 'on' : ''}"><b>${k + 1}</b>${x.name}</button></li>`).join('');
    list.addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b) show(+b.dataset.k, true); });
    panel.append(list);
  }
  function start() { stop(); timer = setInterval(() => show(cur + 1), 9000); show(cur < 0 ? 0 : cur + 1); }
  function stop() { if (timer) { clearInterval(timer); timer = null; const b = panel.querySelector('[data-a="walk"]'); if (b) b.textContent = 'Walk the yatra'; } }
  show(0);
  return { show, stop };
}
