// Lens: a full-screen view over the cosmos with an SVG diagram on one side and a text panel on the other.
// Parts of the diagram carry data-part; clicking one shows its text. Stars carry data-node and open in the map.
// Shares its look (the .kc classes) with the Wheel of the Ages.

import { esc } from './ui.js';

export class Lens {
  constructor(app, graph, { title, sub, viewBox = '-500 -500 1000 1000', onSelect, onOpen, onClose } = {}) {
    Object.assign(this, { graph, onSelect, onOpen, onClose, isOpen: false, current: null });
    const el = (this.el = document.createElement('section'));
    el.className = 'kc lens';
    el.hidden = true;
    el.setAttribute('aria-label', title);
    el.innerHTML = `
      <header class="kc-top">
        <div><h2 class="kc-title">${esc(title)}</h2><p class="lens-sub">${esc(sub)}</p></div>
        <button class="close kc-close" aria-label="Close ${esc(title)}">&times;</button>
      </header>
      <div class="kc-main">
        <div class="kc-stage"><svg class="kc-svg" viewBox="${viewBox}" role="img" aria-label="${esc(title)}"><g class="lens-g"></g></svg>
          <div class="kc-zoom lens-controls"></div>
        </div>
        <article class="kc-text" aria-live="polite"></article>
      </div>`;
    app.appendChild(el);
    this.$ = (s) => el.querySelector(s);
    this.g = this.$('.lens-g');
    this.textEl = this.$('.kc-text');
    this.controls = this.$('.lens-controls');
    this.$('.kc-close').addEventListener('click', () => this.close());
    el.addEventListener('click', (e) => {
      const n = e.target.closest('[data-node]');
      if (n) { this.close(); this.onSelect?.(+n.dataset.node); return; }
      const p = e.target.closest('[data-part]');
      if (p) { this.stopTour?.(); this.show(p.dataset.part); return; }
      const act = e.target.closest('[data-act]');
      if (act) this.action?.(act.dataset.act);
    });
    el.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('[data-part], [data-node]') && e.target.tagName !== 'BUTTON') { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
    });
    window.addEventListener('keydown', (e) => {
      if (!this.isOpen) return;
      if (e.key === 'Escape') { e.stopImmediatePropagation(); this.close(); }
      else if (e.key === 'ArrowRight') { e.stopImmediatePropagation(); this.step(1); }
      else if (e.key === 'ArrowLeft') { e.stopImmediatePropagation(); this.step(-1); }
    }, true);
  }

  open() {
    if (this.isOpen) return;
    this.isOpen = true;
    this.el.hidden = false;
    if (!this.drawn) { this.draw(); this.drawn = true; }
    this.show(this.current || this.order[0]);
    requestAnimationFrame(() => this.el.classList.add('show'));
    this.onOpen?.();
    this.$('.kc-close').focus({ preventScroll: true });
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.stopTour?.();
    this.el.classList.remove('show');
    setTimeout(() => { if (!this.isOpen) this.el.hidden = true; }, 350);
    this.onClose?.();
  }

  // order: the part keys in reading order; parts: { key: { eyebrow, title, body(graph), src } }
  show(key) {
    const p = this.parts[key];
    if (!p) return;
    this.current = key;
    this.el.querySelectorAll('[data-part]').forEach((n) => n.classList.toggle('on', n.dataset.part === key));
    const k = this.order.indexOf(key);
    this.textEl.innerHTML = `
      <p class="kc-eyebrow">${esc(p.eyebrow || '')}</p><h3>${esc(p.title)}${p.native ? ` <span class="lens-native">${esc(p.native)}</span>` : ''}</h3>
      ${p.body(this.graph)}
      ${p.src ? `<p class="kc-src">Sources: ${esc(p.src)}.</p>` : ''}
      ${this.note ? `<p class="kc-note">${this.note}</p>` : ''}`;
    this.textEl.scrollTop = 0;
    const prev = this.$('[data-act="prev"]'), next = this.$('[data-act="next"]');
    if (prev) prev.disabled = k <= 0;
    if (next) next.disabled = k >= this.order.length - 1;
    this.onShow?.(key);
  }

  step(dir) {
    const k = this.order.indexOf(this.current) + dir;
    if (k >= 0 && k < this.order.length) { this.stopTour?.(); this.show(this.order[k]); }
  }

  link(id, label) {
    const i = this.graph.idx(id);
    return i == null ? esc(label) : `<button class="kc-link" data-node="${i}">${esc(label)}</button>`;
  }
}
