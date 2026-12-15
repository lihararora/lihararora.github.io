// Where her body fell: the pithas of the list of 51 that can be placed, on a coastline-only map.
// No route: these are not a pilgrimage in order. A hollow ring marks a seat whose place is disputed.
import { LAND, LAND_BOX } from './land.js';

const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent?.append(e); return e; };
const proj = (lat, lon) => [(lon - LAND_BOX.lon0) * LAND_BOX.k * LAND_BOX.s, (LAND_BOX.lat1 - lat) * LAND_BOX.s];

export function mountPeethas(mapRoot, panel, sites, renderCard) {
  const svg = el('svg', { viewBox: `0 0 ${LAND_BOX.w} ${LAND_BOX.h}`, role: 'img', 'aria-label': `Map of ${sites.length} Shakti pithas across South Asia` }, mapRoot);
  const defs = el('defs', {}, svg);
  const rg = el('radialGradient', { id: 'pithaglow' }, defs);
  el('stop', { offset: '0', 'stop-color': '#ff9ab8', 'stop-opacity': '0.9' }, rg); el('stop', { offset: '1', 'stop-color': '#ff3b5c', 'stop-opacity': '0' }, rg);
  for (let lon = 65; lon <= 95; lon += 5) { const [x] = proj(0, lon); el('line', { class: 'ym-grid', x1: x, y1: 0, x2: x, y2: LAND_BOX.h }, svg); }
  for (let lat = 5; lat <= 35; lat += 5) { const [, y] = proj(lat, 0); el('line', { class: 'ym-grid', x1: 0, y1: y, x2: LAND_BOX.w, y2: y }, svg); }
  el('path', { class: 'ym-land', d: LAND }, svg);
  [['Arabian Sea', 15, 66.5], ['Bay of Bengal', 15, 88.5], ['Himalaya', 33.6, 86]].forEach(([t, lat, lon]) => { const [x, y] = proj(lat, lon); const e = el('text', { class: 'ym-sea', x, y }, svg); e.textContent = t; });

  const nodes = sites.map((s, i) => {
    const [x, y] = proj(s.lat, s.lon);
    const g = el('g', { class: 'ym-site pm-site' + (s.major ? ' major' : '') + (s.note ? ' disputed' : ''), tabindex: 0, role: 'button', 'aria-label': `${s.name}, ${s.place}${s.note ? ', disputed' : ''}` }, svg);
    el('circle', { class: 'glow', cx: x, cy: y, r: s.major ? 22 : 15 }, g);
    el('circle', { class: 'core', cx: x, cy: y, r: s.major ? 5.5 : 4 }, g);
    if (s.note) el('circle', { class: 'pm-ring', cx: x, cy: y, r: 9 }, g);
    const left = s.label === 'l';
    const t = el('text', { x: x + (left ? -13 : 13), y: y + 6 + (s.dy || 0), 'text-anchor': left ? 'end' : 'start' }, g);
    t.textContent = s.name;
    g.addEventListener('click', () => show(i));
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(i); } });
    return g;
  });

  const seen = new Set();
  let cur = -1;
  function show(i) {
    cur = (i + sites.length) % sites.length; seen.add(cur);
    nodes.forEach((n, k) => { n.classList.toggle('on', k === cur); n.classList.toggle('seen', seen.has(k) && k !== cur); });
    const s = sites[cur];
    panel.innerHTML = '';
    panel.append(renderCard({ ...s, title: s.name, ref: `${s.place} · ${s.ref}`, note: s.note ? `<b>Disputed.</b> ${s.note}` : null }));
    const ctl = document.createElement('div');
    ctl.className = 'yp-controls';
    ctl.innerHTML = `<button type="button" class="btn quiet" data-a="prev" aria-label="Previous">‹</button><button type="button" class="btn quiet" data-a="next" aria-label="Next">›</button><span class="yp-count">${seen.size} of ${sites.length} seen</span>`;
    ctl.addEventListener('click', (e) => { const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'prev') show(cur - 1); if (a === 'next') show(cur + 1); });
    panel.append(ctl);
    const list = document.createElement('ol');
    list.className = 'yp-list';
    list.innerHTML = sites.map((x, k) => `<li><button type="button" data-k="${k}" class="${k === cur ? 'on' : ''}"><b>${x.note ? '◌' : '●'}</b>${x.name}</button></li>`).join('');
    list.addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b) show(+b.dataset.k); });
    panel.append(list);
  }
  show(sites.findIndex((s) => s.id === 'pk-kamakhya'));
  return { show };
}
