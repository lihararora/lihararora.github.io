// Ardhanarishvara: the cosmic Shiva and the cosmic Devi as the two halves of one figure.
// Shared by /shiva and /shakti. Drag the seam: all Shiva, all Shakti, or the Lord who is half woman.
import { drawShiva } from '../../shiva/js/figure.js';
import { drawDevi } from './devi.js';

const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent?.append(e); return e; };
const X0 = -720, W = 1440;

export function mountJoin(root, { here = 'shiva', text } = {}) {
  const other = here === 'shiva' ? { href: '/shakti/', label: 'Go to Shakti' } : { href: '/shiva/', label: 'Go to Shiva' };
  root.innerHTML = `<div class="join-grid">
      <div class="join-stage"></div>
      <div class="join-copy">
        <p class="eyebrow">Ardhanarishvara</p>
        <h2>The Lord Who Is Half Woman</h2>
        ${text}
        <div class="join-slider">
          <span>Shakti</span>
          <input type="range" min="0" max="1000" value="500" aria-label="Move the seam between Shakti and Shiva">
          <span>Shiva</span>
        </div>
        <p class="join-hint">Drag the line across the figure, or the slider. In the middle, the two are one.</p>
        <p><a class="btn quiet" href="${other.href}">${other.label} →</a></p>
      </div>
    </div>`;
  const svg = el('svg', { viewBox: `${X0} -1130 ${W} 1680`, class: 'join-svg', role: 'img', 'aria-label': 'Ardhanarishvara: Shiva on the left, Shakti on the right, one figure' }, root.querySelector('.join-stage'));
  const defs = el('defs', {}, svg);
  const cs = el('clipPath', { id: 'join-shiva' }, defs), cd = el('clipPath', { id: 'join-devi' }, defs);
  const rs = el('rect', { x: X0, y: -1200, width: W / 2, height: 1800 }, cs);
  const rd = el('rect', { x: 0, y: -1200, width: W / 2, height: 1800 }, cd);
  const gs = el('g', { 'clip-path': 'url(#join-shiva)' }, svg);
  const gd = el('g', { 'clip-path': 'url(#join-devi)' }, svg);
  drawShiva(gs);
  drawDevi(gd, { id: 'join-devi-fig' });
  const seam = el('line', { x1: 0, y1: -1100, x2: 0, y2: 540, class: 'join-seam' }, svg);
  const knob = el('circle', { cx: 0, cy: 0, r: 26, class: 'join-knob' }, svg);

  const input = root.querySelector('input');
  // The slider runs Shakti (left end) to Shiva (right end): its value is how much of the figure is Shiva.
  function set(v) {
    const x = X0 + W * v;
    rs.setAttribute('width', Math.max(0, x - X0)); rd.setAttribute('x', x); rd.setAttribute('width', Math.max(0, X0 + W - x));
    seam.setAttribute('x1', x); seam.setAttribute('x2', x); knob.setAttribute('cx', x);
    root.classList.toggle('whole', v > 0.47 && v < 0.53);
  }
  input.addEventListener('input', () => set(input.value / 1000));
  let drag = false;
  const fromEvent = (e) => { const r = svg.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); };
  svg.addEventListener('pointerdown', (e) => { drag = true; svg.setPointerCapture(e.pointerId); const v = fromEvent(e); input.value = v * 1000; set(v); });
  svg.addEventListener('pointermove', (e) => { if (!drag) return; const v = fromEvent(e); input.value = v * 1000; set(v); });
  svg.addEventListener('pointerup', () => { drag = false; });
  set(0.5);
}
