// UI building blocks: search boxes, card rendering, bottom-sheet dragging.

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function chip(graph, i, extra = '') {
  const n = graph.nodes[i], t = graph.types.get(n.type);
  return `<button class="chip" data-node="${i}" style="--c:${t.color}" ${extra}><span class="dot"></span>${esc(n.name)}</button>`;
}

/** Autocomplete search box bound to an <input>. Calls onPick(index). */
export class SearchBox {
  constructor(input, list, graph, onPick, { filter = null, limit = 8 } = {}) {
    this.input = input; this.list = list; this.graph = graph; this.onPick = onPick; this.filter = filter; this.limit = limit;
    this.items = []; this.active = -1;
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('spellcheck', 'false');
    input.addEventListener('input', () => this.refresh());
    input.addEventListener('focus', () => { if (input.value) this.refresh(); });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); this.move(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); this.move(-1); }
      else if (e.key === 'Enter') { e.preventDefault(); const i = this.items[Math.max(0, this.active)]; if (i != null) this.pick(i); }
      else if (e.key === 'Escape') { this.close(); input.blur(); }
    });
    input.addEventListener('blur', () => setTimeout(() => this.close(), 160));
    list.addEventListener('pointerdown', (e) => {
      const li = e.target.closest('[data-node]');
      if (li) { e.preventDefault(); this.pick(+li.dataset.node); }
    });
  }
  refresh() {
    const q = this.input.value;
    this.items = this.graph.search(q, this.limit, this.filter);
    this.active = this.items.length ? 0 : -1;
    if (!q.trim()) { this.close(); return; }
    if (!this.items.length) {
      this.list.innerHTML = `<li class="empty">No star by that name yet</li>`;
      this.list.classList.add('open');
      return;
    }
    const g = this.graph;
    this.list.innerHTML = this.items.map((i, k) => {
      const n = g.nodes[i], t = g.types.get(n.type), gal = g.galaxies.get(n.galaxy);
      return `<li data-node="${i}" class="${k === this.active ? 'active' : ''}" style="--c:${t.color}">
        <span class="dot"></span>
        <span class="r-main"><span class="r-name">${esc(n.name)}</span>${n.native ? `<span class="r-native">${esc(n.native)}</span>` : ''}</span>
        <span class="r-meta">${esc(t.short)} · ${esc(gal.name)}</span></li>`;
    }).join('');
    this.list.classList.add('open');
  }
  move(d) {
    if (!this.items.length) return;
    this.active = (this.active + d + this.items.length) % this.items.length;
    [...this.list.children].forEach((li, k) => li.classList.toggle('active', k === this.active));
  }
  pick(i) { this.close(); this.onPick(i); }
  close() { this.list.classList.remove('open'); }
  set(i) { this.input.value = i == null ? '' : this.graph.nodes[i].name; this.value = i; }
}

export function renderCard(graph, i, story) {
  const n = graph.nodes[i], t = graph.types.get(n.type), era = graph.eras.get(n.era), gal = graph.galaxies.get(n.galaxy);
  const groups = graph.grouped(i);
  const conn = groups.map((g) => `
      <section class="conn-group">
        <h4>${esc(g.heading)} <span class="count">${g.items.length}</span></h4>
        <div class="chips">${g.items.map((it) => chip(graph, it.to, it.note ? `title="${esc(it.note)}"` : '')).join('')}</div>
      </section>`).join('');
  return `
    <div class="card-head" style="--c:${t.color}">
      <div class="card-meta"><span class="pill type"><span class="dot"></span>${esc(t.short)}</span><span class="pill era" title="${esc(era.blurb)}">${esc(era.label)}</span></div>
      <h2 class="card-name">${esc(n.name)}</h2>
      ${n.native ? `<div class="card-native" lang="sa">${esc(n.native)}</div>` : ''}
      ${n.aka && n.aka.length ? `<div class="card-aka">Also called ${n.aka.map(esc).join(', ')}</div>` : ''}
    </div>
    <p class="card-essence">${esc(n.essence)}</p>
    <div class="card-story">${story ? `<p>${esc(story)}</p>` : '<p class="loading-line">Unfolding the story</p>'}</div>
    <div class="card-actions">
      <button class="btn ghost" data-act="connect-from">Connect from here</button>
      <button class="btn ghost" data-act="share">Copy link</button>
    </div>
    <div class="card-conn-title"><span>Connections</span><span class="count">${n.deg}</span></div>
    ${conn}
    <div class="card-foot">In the galaxy of <button class="link" data-act="galaxy">${esc(gal.name)}</button></div>`;
}

/**
 * Bottom-sheet behaviour for mobile: drag the handle between snap heights.
 * States: 'closed' | 'peek' | 'full'. Desktop ignores heights via CSS.
 */
export class Sheet {
  constructor(el, { onClose, peek = 0.46, full = 0.9 } = {}) {
    this.el = el; this.onClose = onClose; this.peek = peek; this.full = full; this.state = 'closed';
    const handle = el.querySelector('.sheet-handle');
    if (!handle) return;
    let startY = 0, startH = 0, dragging = false;
    const down = (e) => {
      if (!this.isMobile()) return;
      dragging = true; startY = e.clientY; startH = el.getBoundingClientRect().height;
      el.classList.add('dragging');
      handle.setPointerCapture(e.pointerId);
    };
    const move = (e) => {
      if (!dragging) return;
      const h = Math.max(80, Math.min(el.parentElement.clientHeight * 0.94, startH + (startY - e.clientY)));
      el.style.height = h + 'px';
    };
    const up = (e) => {
      if (!dragging) return;
      dragging = false; el.classList.remove('dragging');
      const h = el.getBoundingClientRect().height, H = el.parentElement.clientHeight;
      const moved = Math.abs(e.clientY - startY) > 6;
      if (!moved) { this.set(this.state === 'full' ? 'peek' : 'full'); return; }
      this.el.dispatchEvent(new Event('sheetchange'));
      if (h < H * 0.25) this.set('closed');
      else if (h < H * (this.peek + this.full) / 2) this.set('peek');
      else this.set('full');
    };
    handle.addEventListener('pointerdown', down);
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', up);
    handle.addEventListener('pointercancel', up);
  }
  isMobile() { return window.matchMedia('(max-width: 760px)').matches; }
  set(state) {
    this.state = state;
    this.el.classList.toggle('open', state !== 'closed');
    this.el.dataset.state = state;
    if (this.isMobile()) this.el.style.height = state === 'full' ? `${this.full * 100}%` : state === 'peek' ? `${this.peek * 100}%` : '';
    else this.el.style.height = '';
    if (state === 'closed' && this.onClose) this.onClose();
    this.el.dispatchEvent(new Event('sheetchange'));
  }
}
