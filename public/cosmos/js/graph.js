// Graph model: indexing, search, weighted shortest paths, grouped connections, quiz generation.
// Pure data, no DOM or WebGL, so it scales independently of rendering.

export function normalize(s) {
  return String(s)
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
}

// Loose transliteration key so "Siva", "Krsna", "Vishnoo" still find their stars.
export function phonetic(s) {
  return normalize(s).replace(/ /g, '')
    .replace(/ksh/g, 'ks').replace(/sh/g, 's').replace(/ri/g, 'r').replace(/w/g, 'v')
    .replace(/aa/g, 'a').replace(/ee/g, 'i').replace(/ii/g, 'i').replace(/oo/g, 'u').replace(/uu/g, 'u')
    .replace(/th/g, 't').replace(/dh/g, 'd').replace(/bh/g, 'b').replace(/ph/g, 'p').replace(/kh/g, 'k').replace(/gh/g, 'g')
    .replace(/(.)\1+/g, '$1').replace(/a$/, '');
}

class MinHeap {
  constructor() { this.a = []; }
  get size() { return this.a.length; }
  push(item) {
    const a = this.a; a.push(item);
    let i = a.length - 1;
    while (i > 0) { const p = (i - 1) >> 1; if (a[p][0] <= a[i][0]) break; [a[p], a[i]] = [a[i], a[p]]; i = p; }
  }
  pop() {
    const a = this.a, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1, r = l + 1; let m = i;
        if (l < a.length && a[l][0] < a[m][0]) m = l;
        if (r < a.length && a[r][0] < a[m][0]) m = r;
        if (m === i) break;
        [a[m], a[i]] = [a[i], a[m]]; i = m;
      }
    }
    return top;
  }
}

export class Graph {
  constructor(data) {
    this.data = data;
    this.schema = data.schema;
    this.nodes = data.nodes;
    this.N = this.nodes.length;
    this.byId = new Map(this.nodes.map((n, i) => [n.id, i]));
    this.types = new Map(this.schema.types.map((t) => [t.key, t]));
    this.eras = new Map(this.schema.eras.map((e) => [e.key, e]));
    this.galaxies = new Map(this.schema.galaxies.map((g) => [g.id, g]));
    this.rels = this.schema.relations;
    this.relByKey = new Map(this.rels.map((r, i) => [r.key, i]));
    this.edges = data.edges.map(([s, r, t, note]) => ({ s, r, t, note: note || '' }));
    this.adj = Array.from({ length: this.N }, () => []);
    this.edges.forEach((e, k) => {
      this.adj[e.s].push({ to: e.t, r: e.r, dir: 1, k });
      this.adj[e.t].push({ to: e.s, r: e.r, dir: -1, k });
    });
    this.stories = null;
    // search index
    this.searchKeys = this.nodes.map((n) => {
      const names = [n.name, ...(n.aka || [])];
      return { names: names.map(normalize), phon: names.map(phonetic) };
    });
  }

  node(i) { return this.nodes[i]; }
  idx(id) { return this.byId.get(id); }
  typeOf(i) { return this.types.get(this.nodes[i].type); }

  /** Human label for traversing an edge from `from` along adjacency entry `a`. */
  relLabel(r, dir) { const rel = this.rels[r]; return dir === 1 ? rel.forward : rel.reverse; }

  search(query, limit = 8, filter = null) {
    const q = normalize(query);
    if (!q) return [];
    const qp = phonetic(query);
    const out = [];
    for (let i = 0; i < this.N; i++) {
      if (filter && !filter(i)) continue;
      const { names, phon } = this.searchKeys[i];
      let best = 0;
      names.forEach((nm, j) => {
        const primary = j === 0;
        let s = 0;
        if (nm === q) s = primary ? 120 : 95;
        else if (nm.startsWith(q)) s = primary ? 90 : 70;
        else if (nm.split(' ').some((w) => w.startsWith(q))) s = primary ? 72 : 58;
        else if (nm.includes(q)) s = primary ? 42 : 34;
        else if (qp.length >= 3 && phon[j].startsWith(qp)) s = primary ? 52 : 44;
        else if (qp.length >= 4 && phon[j].includes(qp)) s = 26;
        best = Math.max(best, s);
      });
      if (best) out.push([best + Math.log2(1 + this.nodes[i].deg) * 3, i]);
    }
    out.sort((a, b) => b[0] - a[0]);
    return out.slice(0, limit).map(([, i]) => i);
  }

  /** Connections of node i grouped by heading, in schema order, sources before targets. */
  grouped(i) {
    const groups = new Map();
    const order = [];
    this.rels.forEach((rel, r) => {
      order.push(`${r}:-1`, `${r}:1`);
    });
    for (const a of this.adj[i]) {
      const rel = this.rels[a.r];
      const key = rel.symmetric ? `${a.r}:1` : `${a.r}:${a.dir}`;
      const heading = rel.symmetric || a.dir === 1 ? rel.group : rel.rgroup;
      if (!groups.has(key)) groups.set(key, { heading, r: a.r, dir: rel.symmetric ? 1 : a.dir, items: [] });
      groups.get(key).items.push({ to: a.to, note: this.edges[a.k].note });
    }
    const res = order.filter((k) => groups.has(k)).map((k) => groups.get(k));
    for (const g of res) g.items.sort((x, y) => this.nodes[y.to].deg - this.nodes[x.to].deg);
    return res;
  }

  /**
   * Weighted shortest path (Dijkstra). Kinship, avatar, devotion and teaching bonds are cheap;
   * structural links (appears-in, located-in) are expensive, so the path reads as a story.
   */
  shortestPath(a, b, allow = null) {
    if (a === b) return [{ node: a, via: null }];
    const dist = new Float64Array(this.N).fill(Infinity);
    const prev = new Int32Array(this.N).fill(-1);
    const prevAdj = new Array(this.N);
    const w = this.rels.map((r) => r.weight || 1);
    dist[a] = 0;
    const h = new MinHeap();
    h.push([0, a]);
    while (h.size) {
      const [d, u] = h.pop();
      if (d > dist[u]) continue;
      if (u === b) break;
      for (const e of this.adj[u]) {
        if (allow && e.to !== b && !allow(e.to)) continue;
        // a tiny degree penalty keeps paths from always routing through the largest hubs
        const nd = d + w[e.r] + 0.02 * Math.log2(1 + this.nodes[e.to].deg);
        if (nd < dist[e.to] - 1e-9) { dist[e.to] = nd; prev[e.to] = u; prevAdj[e.to] = e; h.push([nd, e.to]); }
      }
    }
    if (!isFinite(dist[b])) return null;
    const chain = [];
    let v = b;
    while (v !== a) { const e = prevAdj[v]; chain.push({ node: v, via: { r: e.r, dir: e.dir, note: this.edges[e.k].note } }); v = prev[v]; }
    chain.push({ node: a, via: null });
    chain.reverse();
    // `via` on step k describes the edge from step k-1 to step k, read in travel direction
    return chain;
  }

  edgeBetween(a, b) {
    for (const e of this.adj[a]) if (e.to === b) return e;
    return null;
  }

  // ------------------------------------------------------------------ quiz
  quiz(count = 8, rand = Math.random) {
    const R = (k) => this.relByKey.get(k);
    const living = new Set(['deity', 'goddess', 'avatar', 'hero', 'sage', 'demon', 'saint']);
    const outs = (i, r) => this.adj[i].filter((a) => a.r === r && (a.dir === 1 || this.rels[r].symmetric)).map((a) => a.to);
    const ins = (i, r) => this.adj[i].filter((a) => a.r === r && (a.dir === -1 || this.rels[r].symmetric)).map((a) => a.to);
    const name = (i) => this.nodes[i].name;
    const templates = [
      { r: 'slain-by', ask: (s) => `Who slew ${name(s)}?`, subj: (i) => outs(i, R('slain-by')), pool: ['avatar', 'deity', 'goddess', 'hero'] },
      { r: 'slain-by', ask: (s) => `Whom did ${name(s)} slay?`, subj: (i) => ins(i, R('slain-by')), pool: ['demon', 'hero'] },
      { r: 'avatar-of', ask: (s) => `${name(s)} is an avatar of whom?`, subj: (i) => outs(i, R('avatar-of')), pool: ['deity', 'goddess'] },
      { r: 'form-of', ask: (s) => `${name(s)} is a form of which deity?`, subj: (i) => outs(i, R('form-of')), pool: ['deity', 'goddess', 'avatar'] },
      { r: 'parent-of', ask: (s) => `Which of these is a parent of ${name(s)}?`, subj: (i) => ins(i, R('parent-of')), pool: 'same' },
      { r: 'author-of', ask: (s) => `Who composed the ${name(s)}?`, subj: (i) => ins(i, R('author-of')), pool: ['sage', 'saint', 'demon', 'hero'] },
      { r: 'consort-of', ask: (s) => `Who is a consort of ${name(s)}?`, subj: (i) => outs(i, R('consort-of')), pool: 'same' },
      { r: 'guru-of', ask: (s) => `Who was a guru of ${name(s)}?`, subj: (i) => ins(i, R('guru-of')), pool: ['sage', 'deity', 'avatar', 'saint', 'hero'] },
      { r: 'vahana-of', ask: (s) => `Which divine being carries ${name(s)}?`, subj: (i) => ins(i, R('vahana-of')), pool: ['deity'] },
      { r: 'devotee-of', ask: (s) => `${name(s)} was devoted to whom?`, subj: (i) => outs(i, R('devotee-of')), pool: ['deity', 'goddess', 'avatar', 'hero', 'sage'] },
      { r: 'teaches', ask: (s) => `Who taught ${name(s)}?`, subj: (i) => ins(i, R('teaches')), pool: ['sage', 'saint', 'avatar', 'deity', 'hero'] },
      { r: 'appears-in', ask: (s) => `In which text does "${name(s)}" appear as a teaching?`, subj: (i) => (this.nodes[i].type === 'concept' ? outs(i, R('appears-in')) : []), pool: ['text'] },
      { r: 'located-in', ask: (s) => `Which sacred place is an abode of ${name(s)}?`, subj: (i) => (living.has(this.nodes[i].type) ? outs(i, R('located-in')) : []), pool: ['place'] },
    ];
    const pick = (arr) => arr[Math.floor(rand() * arr.length)];
    const shuffle = (arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
    const questions = [];
    const usedSubjects = new Set();
    let guard = 0;
    while (questions.length < count && guard++ < 600) {
      const t = templates[Math.floor(rand() * templates.length)];
      const subject = Math.floor(rand() * this.N);
      if (usedSubjects.has(subject)) continue;
      const valid = t.subj(subject);
      if (!valid.length) continue;
      const answer = pick(valid);
      const validSet = new Set(valid);
      const ans = this.nodes[answer];
      const poolTypes = t.pool === 'same' ? [ans.type] : t.pool;
      let candidates = [];
      for (let i = 0; i < this.N; i++) {
        if (i === subject || validSet.has(i)) continue;
        if (!poolTypes.includes(this.nodes[i].type)) continue;
        if (this.nodes[i].deg < 2) continue;
        candidates.push(i);
      }
      // prefer plausible distractors from the same galaxy
      const near = candidates.filter((i) => this.nodes[i].galaxy === ans.galaxy || this.nodes[i].galaxy === this.nodes[subject].galaxy);
      const pool = shuffle(near.length >= 3 ? near : candidates).slice(0, 3);
      if (pool.length < 3) continue;
      usedSubjects.add(subject);
      const rIdx = R(t.r);
      const e = this.adj[subject].find((a) => a.to === answer && a.r === rIdx);
      questions.push({
        text: t.ask(subject),
        subject, answer,
        options: shuffle([answer, ...pool]),
        edge: e ? { k: e.k, r: e.r, dir: e.dir } : null,
      });
    }
    return questions;
  }

  /** Readable sentence for edge k, e.g. "Hanuman is a devotee of Rama". */
  sentence(k) {
    const e = this.edges[k];
    return `${this.nodes[e.s].name} ${this.rels[e.r].forward} ${this.nodes[e.t].name}`;
  }
}
