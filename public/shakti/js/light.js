// Born of Light (Devi Mahatmya 2 = Markandeya Purana 82): the gods' light gathers into the Goddess,
// each light becoming part of her body, each god arming her. Tap a god to see what was given.
import { drawDevi } from './devi.js';

const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent?.append(e); return e; };

export function mountLight(root, data) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.innerHTML = `<div class="lt-grid">
      <div class="lt-stage"></div>
      <div class="lt-copy"><p class="eyebrow">${data.ref}</p><h3>${data.title}</h3>
        <div class="tale">${data.tale.map((p) => `<p>${p}</p>`).join('')}</div>
        <div class="lt-detail" aria-live="polite"><p class="lt-hint">${data.hint}</p></div>
        <div class="actions"><button type="button" class="btn" data-a="gather">Gather the light</button></div>
        <div class="meta">${data.meta}</div></div></div>`;
  const svg = el('svg', { viewBox: '-750 -440 1500 880', class: 'lt-svg', role: 'img', 'aria-label': 'The gods around the Goddess, each giving light and a gift' }, root.querySelector('.lt-stage'));
  const defs = el('defs', {}, svg);
  const rg = el('radialGradient', { id: 'lt-core' }, defs);
  el('stop', { offset: 0, 'stop-color': 'rgba(255,236,190,0.9)' }, rg); el('stop', { offset: 1, 'stop-color': 'rgba(255,160,90,0)' }, rg);
  const core = el('circle', { r: 150, fill: 'url(#lt-core)', class: 'lt-core' }, svg);
  const fig = el('g', { transform: 'translate(0 70) scale(0.36)', class: 'lt-fig' }, svg);
  drawDevi(fig, { id: 'lt-devi' });
  const gStreams = el('g', {}, svg), gNodes = el('g', {}, svg);
  const n = data.gods.length;
  const nodes = data.gods.map((g, i) => {
    const a = (-90 + (360 * i) / n) * (Math.PI / 180), x = 500 * Math.cos(a), y = 330 * Math.sin(a);
    const cx = x * 0.35, cy = y * 0.35 - 40;
    const s = el('path', { d: `M${x.toFixed(1)} ${y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} 0 20`, class: 'lt-stream', pathLength: 1 }, gStreams);
    s.style.stroke = g.color;
    const node = el('g', { class: 'lt-god', tabindex: 0, role: 'button', 'aria-label': `${g.name}: ${g.gift}` }, gNodes);
    el('circle', { cx: x, cy: y, r: 11, fill: g.color, class: 'lt-dot' }, node);
    const right = x > 40, left = x < -40;
    const t = el('text', { x: x + (right ? 20 : left ? -20 : 0), y: y + (Math.abs(x) <= 40 ? (y < 0 ? -22 : 34) : 6), 'text-anchor': right ? 'start' : left ? 'end' : 'middle', class: 'lt-name' }, node);
    t.textContent = g.name;
    const t2 = el('text', { x: x + (right ? 20 : left ? -20 : 0), y: y + (Math.abs(x) <= 40 ? (y < 0 ? -4 : 52) : 26), 'text-anchor': right ? 'start' : left ? 'end' : 'middle', class: 'lt-gift' }, node);
    t2.textContent = g.short;
    node.addEventListener('click', () => show(i));
    node.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(i); } });
    return { node, s };
  });
  const detail = root.querySelector('.lt-detail');
  function light(i, on) { nodes[i].node.classList.toggle('lit', on); nodes[i].s.classList.toggle('lit', on); }
  function show(i) {
    nodes.forEach((x, k) => x.node.classList.toggle('sel', k === i));
    nodes.forEach((x, k) => x.s.classList.toggle('sel', k === i));
    light(i, true); glow();
    const g = data.gods[i];
    detail.innerHTML = `<p class="lt-who" style="color:${g.color}">${g.name}</p>${g.part ? `<p><b>His light became</b> ${g.part}.</p>` : ''}<p><b>His gift:</b> ${g.gift}.</p><p class="lt-ref">${g.ref}</p>`;
  }
  function glow() {
    const k = nodes.filter((x) => x.node.classList.contains('lit')).length / n;
    core.style.opacity = 0.15 + 0.85 * k; fig.style.opacity = 0.25 + 0.75 * k;
  }
  let timers = [];
  root.querySelector('[data-a="gather"]').addEventListener('click', () => {
    timers.forEach(clearTimeout); timers = [];
    nodes.forEach((x, i) => { light(i, false); x.node.classList.remove('sel'); x.s.classList.remove('sel'); });
    glow();
    data.gods.forEach((g, i) => timers.push(setTimeout(() => { light(i, true); glow(); detail.innerHTML = `<p class="lt-who" style="color:${g.color}">${g.name}</p><p>${g.short}</p>`; }, reduced ? 0 : 300 + i * 420)));
    timers.push(setTimeout(() => { detail.innerHTML = `<p class="lt-done">${data.done}</p>`; }, reduced ? 0 : 300 + n * 420 + 400));
  });
  glow();
}
