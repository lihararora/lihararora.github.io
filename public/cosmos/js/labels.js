// Star labels: a small pool of DOM elements reassigned each frame to the most important visible stars,
// with collision avoidance and distance fading. Cost is O(N) per refresh, independent of DOM size.

export class Labels {
  constructor(layer, cosmos, graph, { mobile }) {
    this.layer = layer;
    this.cosmos = cosmos;
    this.graph = graph;
    this.mobile = mobile;
    this.max = mobile ? 16 : 36;
    this.pool = [];
    for (let i = 0; i < this.max + 24; i++) {
      const el = document.createElement('div');
      el.className = 'star-label';
      el.style.opacity = '0';
      layer.appendChild(el);
      this.pool.push({ el, node: -1, op: 0 });
    }
    this.galaxyEls = new Map();
    this.forced = new Set();
    this.emph = new Set();
    this.frame = 0;
    const clearSizes = () => this.galaxyEls.forEach(el=>{el._w=0;el._h=0;});
    document.fonts.addEventListener('loadingdone', clearSizes);
    window.addEventListener('resize', clearSizes);
    this.assignment = new Map(); // node -> pool slot
    this.o = {};
  }

  /** Nodes whose labels must show (selection, neighbours, path, journey). */
  setForced(set, emph = null) { this.forced = new Set(set || []); this.emph = new Set(emph || []); this.frame = 0; }

  setGalaxyLabels(layoutKey) {
    for (const el of this.galaxyEls.values()) el.remove();
    this.galaxyEls.clear();
    const L = this.cosmos.layoutData(layoutKey);
    for (const g of Object.keys(L.groups)) {
      let title, sub;
      if (layoutKey === 'galaxy') { const G = this.graph.galaxies.get(g); title = G.name; sub = G.subtitle; }
      else if (layoutKey === 'type') { title = this.graph.types.get(g).label; sub = ''; }
      else { const E = this.graph.eras.get(g); title = E.label; sub = E.blurb; }
      const el = document.createElement('button');
      el.className = 'galaxy-label';
      el.style.setProperty('--tint',this.cosmos.groupColor(layoutKey,g));
      el.setAttribute('aria-label','Focus on '+title);
      el.title=title+(sub?' · '+sub:'');
      el.onclick=()=>{
        const c=this.cosmos;
        const point=c.layoutData(layoutKey).groups[g];
        const target=c.controls.target.clone().set(...point.c);
        c.flyTo(target,point.r*(this.mobile?5.6:3.1),{duration:850});
      };
      el.innerHTML = `<span class="gl-title"></span><span class="gl-sub"></span>`;
      el.firstChild.textContent = this.mobile && layoutKey==='galaxy'
        ? ({bhakti:'Saints',vedic:'Vedic',shakta:'Devi',tirtha:'Places',darshana:'Ideas',ramayana:'Ramayana',mahabharata:'Mahabharata'}[g]||title)
        : title;
      el.lastChild.textContent = sub;
      el.dataset.group = g;
      this.layer.appendChild(el);
      this.galaxyEls.set(g, el);
    }
  }

  update() {
    const c = this.cosmos, g = this.graph, N = g.N, o = this.o;
    const W = c.width, H = c.height;
    const camDist = c.camera.position.distanceTo(c.controls.target);
    this.frame++;
    const far = Math.min(1, Math.max(0, (camDist - 475) / 355));
    const L = c.layoutData(c.layoutKey);
    const boxes = [];
    // nearer galaxies claim their space first; overlapping titles yield
    const order = [...this.galaxyEls.keys()].map((grp) => {
      const info = L.groups[grp];
      const v = new c.camera.position.constructor(info.c[0], info.c[1], info.c[2]);
      const dist = v.distanceTo(c.camera.position);
      v.project(c.camera);
      return { grp, info, v, dist };
    }).sort((a, b) => a.dist - b.dist);
    for (const { grp, v, info, dist } of order) {
      const el = this.galaxyEls.get(grp);
      const on = v.z > -1 && v.z < 1;
      const x = (v.x * 0.5 + 0.5) * W, y = (-v.y * 0.5 + 0.5) * H - Math.min(this.mobile?47:89, H*info.r*.79/dist);
      const w = (el._w ||= el.offsetWidth+8), h = (el._h ||= el.offsetHeight+6);
      const inBounds = x>w/2 && x<W-w/2 && y>h+(this.mobile?53:62) && y<H-(this.mobile?136:75);
      const box = { x0: x - w / 2, x1: x + w / 2, y0: y - h, y1: y };
      const clash = boxes.some((b) => !(box.x1 < b.x0 || box.x0 > b.x1 || box.y1 < b.y0 || box.y0 > b.y1));
      const quiet = state => (state === 'path' ? 0.35 : 1);
      const target = inBounds && on && !clash ? far * (c.morph ? 0.25 : 1) * quiet(this.mode) : 0;
      if (on && !clash && target > 0.05) boxes.push(box);
      el._op = (el._op ?? 0) + (target - (el._op ?? 0)) * 0.12;
      el.style.opacity = el._op.toFixed(3);
      if (el.inert !== (target<.4)) el.inert=target<.4;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`;
    }
    const recompute = this.frame % 3 === 1 || this.cosmos.flight || this.cosmos.morph;

    if (recompute) {
      // score candidates
      const cand = [];
      for (let i = 0; i < N; i++) {
        const a = c.vis[i] * c.dim[i];
        if (a < 0.35 && !this.forced.has(i)) continue;
        c.project(i, o);
        if (o.z < -1 || o.z > 1 || o.x < -40 || o.x > W + 40 || o.y < -20 || o.y > H + 20) continue;
        const px = c.pixelSize(i);
        const forced = this.forced.has(i);
        // labels appear once a star is big enough on screen; hubs earlier
        const reveal = forced ? 1 : Math.min(1, Math.max(0, (px - 7.5) / 9)) * (1-far);
        if(!forced && (o.y<92 || o.y>H-(this.mobile?150:85) || o.x<38 || o.x>W-38)) continue;
        if (!forced && reveal <= 0) continue;
        const score = (forced ? 1e6 : 0) + (this.emph.has(i) ? 1e6 : 0) + px * (1 + Math.log2(1 + g.nodes[i].deg) * 0.35);
        cand.push({ i, x: o.x, y: o.y, px, score, reveal });
      }
      cand.sort((a, b) => b.score - a.score);
      // greedy collision avoidance on a coarse rectangle model
      const placed = boxes.map((b) => ({ ...b }));
      const chosen = [];
      const base = far > 0.35 ? Math.round(this.max * (this.mobile ? 0.45 : 0.42)) : this.max;
      const limit = base + Math.min(this.forced.size, this.mobile ? 8 : 24);
      for (const k of cand) {
        if (chosen.length >= limit) break;
        const name = g.nodes[k.i].name;
        const big = this.emph.has(k.i) || g.nodes[k.i].deg >= 18;
        const w = name.length * (big ? 8.6 : 7.4) + 12, h = big ? 22 : 18;
        const gap = Math.max(6, k.px * 0.28);
        const hits = (rc) => placed.some((r) => !(rc.x1 < r.x0 || rc.x0 > r.x1 || rc.y1 < r.y0 || rc.y0 > r.y1));
        // try below the star, then above it; emphasised labels always show
        // candidate spots: below, above, right, left (dx shifts the label centre)
        const spots = [
          { dx: 0, off: gap }, { dx: 0, off: -gap - h },
          { dx: w / 2 + gap, off: -h / 2 }, { dx: -w / 2 - gap, off: -h / 2 },
        ];
        let pick = null;
        for (const sp of spots) {
          const rc = { x0: k.x + sp.dx - w / 2, x1: k.x + sp.dx + w / 2, y0: k.y + sp.off, y1: k.y + sp.off + h };
          if (!hits(rc)) { pick = { ...sp, rc }; break; }
        }
        if (!pick) {
          if (!this.emph.has(k.i)) continue;
          pick = { ...spots[0], rc: { x0: k.x - w / 2, x1: k.x + w / 2, y0: k.y + gap, y1: k.y + gap + h } };
        }
        placed.push(pick.rc);
        chosen.push({ ...k, off: pick.off, dx: pick.dx, big });
      }
      this.chosen = chosen;
      // stable assignment: keep elements on the same node to avoid flicker
      const want = new Map(chosen.map((k) => [k.i, k]));
      for (const [node, slot] of [...this.assignment]) if (!want.has(node)) { this.pool[slot].target = 0; this.assignment.delete(node); this.pool[slot].leaving = true; }
      for (const k of chosen) {
        if (this.assignment.has(k.i)) continue;
        const slot = this.pool.findIndex((p) => p.node === -1);
        if (slot < 0) continue;
        const p = this.pool[slot];
        p.node = k.i; p.leaving = false; p.op = 0;
        p.el.textContent = g.nodes[k.i].name;
        p.el.style.setProperty('--c', g.types.get(g.nodes[k.i].type).color);
        this.assignment.set(k.i, slot);
      }
    }

    // position + fade every frame for smoothness
    const chosenMap = new Map((this.chosen || []).map((k) => [k.i, k]));
    for (let s = 0; s < this.pool.length; s++) {
      const p = this.pool[s];
      if (p.node < 0) continue;
      const k = chosenMap.get(p.node);
      c.project(p.node, o);
      const vis = o.z > -1 && o.z < 1;
      const target = k && vis && !p.leaving ? Math.min(1, k.reveal) * (0.35 + 0.65 * c.vis[p.node] * c.dim[p.node]) : 0;
      p.op += (target - p.op) * 0.18;
      if (p.leaving && p.op < 0.02) { p.node = -1; p.leaving = false; p.el.style.opacity = '0'; continue; }
      const off = k ? k.off : 8, dx = k ? k.dx || 0 : 0;
      p.el.style.opacity = p.op.toFixed(3);
      p.el.style.transform = `translate3d(${(o.x + dx).toFixed(1)}px, ${(o.y + off).toFixed(1)}px, 0) translateX(-50%)`;
      p.el.classList.toggle('emph', this.emph.has(p.node));
      p.el.classList.toggle('big', !!(k && k.big));
    }

    // galaxy titles: visible from afar, fade as you dive in
  }
}
