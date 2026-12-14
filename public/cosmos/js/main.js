// Sanatan Cosmos: application wiring. State, selection, filters, layouts, connect-any-two, journeys, quiz, routing.

import { Graph } from './graph.js';
import { Cosmos } from './cosmos.js';
import { Labels } from './labels.js';
import { esc, chip, SearchBox, renderCard, Sheet } from './ui.js';
import { Kalachakra } from './kalachakra.js';
import { Samsara } from './samsara.js';
import { Chakras } from './chakras.js';
import { Sky } from './sky.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const mobileQuery = window.matchMedia('(max-width: 760px)');
const isMobile = () => mobileQuery.matches;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const app = $('#app');
const state = {
  selected: null,
  mode: 'explore',          // explore | path | journey
  panel: null,
  types: new Set(),
  eras: new Set(),
  path: null,
  journey: null,
  pathRun: 0,
};

boot().catch((e) => {
  console.error(e);
  $('#loader-text').textContent = 'The stars could not be gathered. Please reload the page.';
});

async function boot() {
  if (!webglAvailable()) {
    $('#loader-text').innerHTML = 'This map needs WebGL. Please open it in a recent browser with hardware acceleration enabled.';
    return;
  }
  const res = await fetch('generated/cosmos.json');
  if (!res.ok) throw new Error('cosmos.json ' + res.status);
  const data = await res.json();
  const graph = new Graph(data);
  window.cosmosGraph = graph;
  state.types = new Set(graph.schema.types.map((t) => t.key));
  state.eras = new Set(graph.schema.eras.map((e) => e.key));

  // stories load in the background; cards fill in when ready
  const storiesReady = fetch('generated/stories.json').then((r) => r.json()).then((s) => { graph.stories = s; refreshCardStory(); });

  const cosmos = new Cosmos($('#stage'), graph, { mobile: isMobile() });
  const labels = new Labels($('#labels'), cosmos, graph, { mobile: isMobile() });
  labels.setGalaxyLabels('galaxy');
  cosmos.on('frame', () => labels.update());
  Object.assign(state, { graph, cosmos, labels, storiesReady });
  window.cosmos = cosmos;

  setupChrome();
  setupPointer();
  setupKeys();
  applyFilters(false);
  $('#stats').textContent = `${graph.N} stars · ${graph.edges.length} threads · ${graph.schema.galaxies.length} galaxies`;
  $('#search').placeholder = isMobile() ? `Search ${graph.N} stars` : `Search ${graph.N} stars: Hanuman, Atman, Kashi...`;
  $('#intro-lede').textContent = `${graph.N} deities and sages, avatars and asuras, saints, scriptures, ideas and holy places, drawn as stars and joined by ${graph.edges.length} threads of kinship, devotion, teaching and story.`;

  app.classList.remove('booting');
  $('#loader').classList.add('done');
  setTimeout(() => $('#loader').remove(), 1200);

  const routed = handleRoute(true);
  if (!routed) {
    if (!localStorage.getItem('cosmos-intro-seen')) showIntro();
    else cinematicArrival();
  }
  window.addEventListener('hashchange', () => { if (!state.ignoreHash) handleRoute(false); state.ignoreHash = false; });
  window.cosmosReady = true;
}

function webglAvailable() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

// ------------------------------------------------------------------ intro
function showIntro() {
  const intro = $('#intro');
  intro.hidden = false;
  app.classList.add('intro-on');
  state.cosmos.camera.position.set(0, 2600, 7600);
  requestAnimationFrame(() => intro.classList.add('show'));
  $('#enter').addEventListener('click', () => {
    localStorage.setItem('cosmos-intro-seen', '1');
    intro.classList.remove('show');
    app.classList.remove('intro-on');
    setTimeout(() => (intro.hidden = true), 900);
    cinematicArrival();
  }, { once: true });
}

function cinematicArrival() {
  const c = state.cosmos;
  if (c.camera.position.length() < 2000) c.camera.position.set(0, 1100, 3800);
  c.controls.target.set(0, 0, 0);
  c.flyHome({ duration: 4200, keepDirection: false });
}

// ------------------------------------------------------------------ chrome
function setupChrome() {
  const { graph } = state;
  // main search
  state.search = new SearchBox($('#search'), $('#search-results'), graph, (i) => { $('#search').value = ''; $('#search').blur(); select(i); });

  // tools and dock
  $$('[data-panel]').forEach((b) => b.addEventListener('click', () => togglePanel(b.dataset.panel)));
  $$('[data-close]').forEach((b) => b.addEventListener('click', () => (b.dataset.close === 'card' ? deselect() : closePanel())));
  $('#brand').addEventListener('click', (e) => { e.preventDefault(); resetView(); });

  // the three wheels: of time, of life, and of the subtle body. Each is a full-screen view with its own link.
  const wheelHooks = (key) => ({
    onOpen: () => {
      for (const [k, w] of Object.entries(state.wheels)) if (k !== key && w.isOpen) w.close();
      if (state.mode !== 'explore') exitMode();
      deselect(); closePanel(true); app.classList.add('wheel-open'); setHash(key);
      setTimeout(() => state.wheels[key].isOpen && state.cosmos.setPaused(true), 400);
    },
    onClose: () => {
      if (Object.values(state.wheels).some((w) => w.isOpen)) return;
      state.cosmos.setPaused(false); app.classList.remove('wheel-open');
      if (location.hash === '#' + key) setHash('');
    },
    onSelect: (i) => setTimeout(() => select(i), 60),
  });
  state.wheels = {
    ages: new Kalachakra(app, graph, wheelHooks('ages')),
    samsara: new Samsara(app, graph, wheelHooks('samsara')),
    chakras: new Chakras(app, graph, wheelHooks('chakras')),
    sky: new Sky(app, graph, wheelHooks('sky')),
  };
  state.ages = state.wheels.ages;

  // sheets
  state.cardSheet = new Sheet($('#card'), { onClose: () => { if (state.selected != null && !state.closingCard) deselect(); } });
  state.panelSheet = new Sheet($('#panel'), { onClose: () => { if (state.panel && !state.closingPanel) closePanel(); }, peek: 0.56 });

  // layout switch
  $('#layout-buttons').innerHTML = graph.schema.layouts.map((l) => `<button role="radio" data-layout="${l.key}" aria-checked="${l.key === 'galaxy'}">${esc(l.label)}</button>`).join('');
  $$('#layout-buttons button').forEach((b) => b.addEventListener('click', () => setLayout(b.dataset.layout)));

  // card interactions (delegated)
  $('#card-body').addEventListener('click', (e) => {
    const c = e.target.closest('[data-node]');
    if (c) { select(+c.dataset.node); return; }
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'connect-from') { openPanel('connect'); state.connectFrom.set(state.selected); $('#connect-to').focus(); }
    if (act === 'share') copyLink();
    if (act === 'galaxy') {
      const n = graph.nodes[state.selected];
      if (state.cosmos.layoutKey !== 'galaxy') setLayout('galaxy');
      const members = graph.nodes.map((m, i) => (m.galaxy === n.galaxy ? i : -1)).filter((i) => i >= 0);
      deselect();
      setTimeout(() => state.cosmos.frameNodes(members, { pad: 1.15 }), state.cosmos.morph ? 2600 : 0);
    }
  });
  hoverPreview($('#card-body'));
  ['#card', '#panel'].forEach((sel) => $(sel).addEventListener('sheetchange', () => setTimeout(updateViewShift, 30)));
  window.addEventListener('resize', () => {
    updateViewShift();
    if (state.selected != null) state.cardSheet.set(state.cardSheet.state === 'closed' ? 'peek' : state.cardSheet.state);
  });
}

function hoverPreview(root) {
  root.addEventListener('pointerover', (e) => { const c = e.target.closest('[data-node]'); if (c) state.cosmos.setHover(+c.dataset.node); });
  root.addEventListener('pointerout', (e) => { if (e.target.closest('[data-node]')) state.cosmos.setHover(null); });
}

function updateModeChip() {
  const chipEl = $('#modechip');
  const show = state.mode === 'path' && state.path && state.panel !== 'connect';
  chipEl.hidden = !show;
  if (!show) return;
  const g = state.graph;
  chipEl.innerHTML = `<span class="mc-label">${esc(g.nodes[state.path.a].name)} <i>to</i> ${esc(g.nodes[state.path.b].name)}</span>
    <button class="link" data-mc="show">Show</button><span class="mc-sep">·</span><button class="link" data-mc="clear">Clear</button>`;
  chipEl.querySelector('[data-mc="show"]').onclick = () => openPanel('connect');
  chipEl.querySelector('[data-mc="clear"]').onclick = () => exitMode();
}

function updateViewShift() {
  updateModeChip();
  const H = window.innerHeight;
  const narr = $('#narration');
  const narrH = narr.classList.contains('show') ? narr.getBoundingClientRect().height : 0;
  if (isMobile()) {
    // centre the focus in the strip between the top bar and whichever sheet is open
    const sheet = state.selected != null ? state.cardSheet : state.panel ? state.panelSheet : null;
    let bottom = 62;
    if (sheet && sheet.state !== 'closed') bottom += H * Math.min(0.56, sheet.state === 'full' ? 0.56 : sheet.peek);
    if (narrH && !sheetEl) bottom = narrH;
    const top = 64, visibleCentre = (top + (H - bottom)) / 2;
    state.cosmos.setViewShift(0, H / 2 - visibleCentre);
    return;
  }
  const left = state.panel ? 195 : 0, right = state.selected != null ? -215 : 0;
  state.cosmos.setViewShift(left + right, narrH ? narrH / 2 - 10 : 0);
}

function toast(msg, ms = 2600) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove('show'), ms);
}

function copyLink() {
  const url = location.href;
  (navigator.clipboard?.writeText(url) || Promise.reject()).then(() => toast('Link copied'), () => toast(url, 5000));
}

function setHash(h) {
  const next = h ? '#' + h : location.pathname + location.search;
  if (('#' + h) === location.hash) return;
  state.ignoreHash = true;
  history.replaceState(null, '', h ? '#' + h : location.pathname + location.search);
  state.ignoreHash = false;
  void next;
}

// ------------------------------------------------------------------ pointer and keys
function setupPointer() {
  const el = state.cosmos.renderer.domElement;
  const tip = $('#tooltip');
  let down = null;
  el.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId }; tip.classList.remove('show'); });
  el.addEventListener('pointerup', (e) => {
    if (!down || down.id !== e.pointerId) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    const quick = performance.now() - down.t < 600;
    down = null;
    if (moved > 7 || !quick) return;
    const rect = el.getBoundingClientRect();
    const i = state.cosmos.pick(e.clientX - rect.left, e.clientY - rect.top, e.pointerType === 'touch' ? 26 : 14);
    if (i != null) select(i);
    else if (state.mode === 'explore' && state.selected != null && !isMobile()) deselect();
  });
  let raf = 0;
  el.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || e.buttons) return;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const rect = el.getBoundingClientRect();
      const i = state.cosmos.pick(e.clientX - rect.left, e.clientY - rect.top, 12);
      state.cosmos.setHover(i);
      el.style.cursor = i != null ? 'pointer' : '';
      if (i != null) {
        const n = state.graph.nodes[i], t = state.graph.types.get(n.type);
        tip.innerHTML = `<span class="dot" style="--c:${t.color}"></span><b>${esc(n.name)}</b><span>${esc(t.short)} · ${esc(state.graph.eras.get(n.era).label)}</span>`;
        tip.style.transform = `translate3d(${e.clientX + 14}px, ${e.clientY + 14}px, 0)`;
        tip.classList.add('show');
      } else tip.classList.remove('show');
    });
  });
  el.addEventListener('pointerleave', () => { tip.classList.remove('show'); state.cosmos.setHover(null); });
}

function setupKeys() {
  window.addEventListener('keydown', (e) => {
    const typing = /INPUT|TEXTAREA/.test(document.activeElement?.tagName);
    if (e.key === '/' && !typing) { e.preventDefault(); $('#search').focus(); return; }
    if (typing) return;
    if (e.key === 'Escape') {
      if (state.selected != null) deselect();
      else if (state.panel) closePanel();
      else if (state.mode !== 'explore') exitMode();
    }
    if (state.mode === 'journey') {
      if (e.key === 'ArrowRight') journeyStep(state.journey.step + 1);
      if (e.key === 'ArrowLeft') journeyStep(state.journey.step - 1);
    }
  });
}

// ------------------------------------------------------------------ selection
function neighbourhood(i) {
  const set = new Set([i]), edges = new Set();
  for (const a of state.graph.adj[i]) { set.add(a.to); edges.add(a.k); }
  return { set, edges };
}

function select(i, { fly = true, keepPanel = false } = {}) {
  const { cosmos, labels, graph } = state;
  state.selected = i;
  pinned.add(i);
  applyFilters(false);
  cosmos.select(i);
  const { set, edges } = neighbourhood(i);
  if (state.mode === 'explore') {
    cosmos.setFocus(set, 0.3);
    cosmos.setEdgeHighlight(edges);
    labels.setForced(set, [i]);
  } else {
    const keep = new Set([...modeNodes(), ...set]);
    cosmos.setFocus(keep, state.mode === 'path' ? 0.12 : 0.25);
    cosmos.setEdgeHighlight(edges);
    labels.setForced(keep, [i, ...modeNodes()]);
  }
  if (fly) cosmos.flyToNode(i);
  cosmos.pauseIdle = true; cosmos.setIdle(false);
  $('#card-body').innerHTML = renderCard(graph, i, graph.stories?.[graph.nodes[i].id]);
  $('#card-body').scrollTop = 0;
  $('#card').scrollTop = 0;
  if (isMobile() && state.panel && !keepPanel) closePanel(true);
  state.cardSheet.set(isMobile() ? 'peek' : 'full');
  app.classList.add('card-open');
  updateViewShift();
  if (state.mode === 'explore') setHash('node=' + graph.nodes[i].id);
}

function refreshCardStory() {
  if (state.selected == null) return;
  const s = state.graph.stories?.[state.graph.nodes[state.selected].id];
  const box = $('#card-body .card-story');
  if (box && s) box.innerHTML = `<p>${esc(s)}</p>`;
}

function deselect() {
  const { cosmos, labels } = state;
  if (state.selected != null) pinned.delete(state.selected);
  state.selected = null;
  cosmos.select(null);
  cosmos.setEdgeHighlight(null);
  cosmos.pauseIdle = false;
  if (state.mode === 'explore') { cosmos.setFocus(null); labels.setForced([]); setHash(''); }
  else { cosmos.setFocus(new Set(modeNodes()), state.mode === 'path' ? 0.12 : 0.25); labels.setForced(modeNodes(), state.mode === 'journey' ? [currentJourneyNode()] : modeNodes()); }
  state.closingCard = true;
  state.cardSheet.set('closed');
  state.closingCard = false;
  app.classList.remove('card-open');
  updateViewShift();
  applyFilters(false);
}

function resetView() {
  if (state.mode !== 'explore') exitMode();
  deselect();
  closePanel();
  state.cosmos.flyHome();
}

function modeNodes() {
  if (state.mode === 'path' && state.path) return state.path.chain.map((s) => s.node);
  if (state.mode === 'journey' && state.journey) return state.journey.visited;
  return [];
}
function currentJourneyNode() { const j = state.journey; return j ? state.graph.idx(j.def.steps[j.step].node) : null; }

// ------------------------------------------------------------------ filters
const pinned = new Set(); // always visible (selection, path, journey)

function applyFilters(reframe = true) {
  const { graph, cosmos } = state;
  const mask = new Uint8Array(graph.N);
  let count = 0;
  for (let i = 0; i < graph.N; i++) {
    const n = graph.nodes[i];
    mask[i] = (state.types.has(n.type) && state.eras.has(n.era)) || pinned.has(i) || modeNodes().includes(i) ? 1 : 0;
    count += mask[i];
  }
  cosmos.setFilterVisibility(mask);
  state.visibleCount = count;
  if (state.panel === 'filters') updateFilterCounts();
  if (reframe) {
    clearTimeout(applyFilters.t);
    applyFilters.t = setTimeout(() => {
      const vis = [...mask.keys()].filter((i) => mask[i]);
      if (vis.length && vis.length < graph.N * 0.8) cosmos.frameNodes(vis, { pad: 1.1 });
      else if (vis.length === graph.N) cosmos.flyHome();
    }, 450);
  }
}

function setLayout(key) {
  const { cosmos, labels } = state;
  if (cosmos.layoutKey === key) return;
  cosmos.setLayout(key);
  labels.setGalaxyLabels(key);
  $$('#layout-buttons button').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.layout === key)));
  cosmos.clearTrails();
  const label = state.graph.schema.layouts.find((l) => l.key === key).label;
  toast(key === 'era' ? 'Arranged in time: the Timeless at the hub, the ages around it' : key === 'type' ? 'Gathered by kind' : 'Gathered into galaxies');
  void label;
  setTimeout(() => {
    redrawTrails();
    if (state.selected != null) cosmos.flyToNode(state.selected);
    else if (state.mode === 'path' && state.path) cosmos.frameNodes(state.path.chain.map((s) => s.node));
    else if (state.mode === 'journey') cosmos.flyToNode(currentJourneyNode());
    else cosmos.flyHome();
  }, 2700);
}

// ------------------------------------------------------------------ panels
function togglePanel(name) { if (state.panel === name) closePanel(); else openPanel(name); }

function openPanel(name) {
  state.panel = name;
  $$('[data-panel]').forEach((b) => b.classList.toggle('on', b.dataset.panel === name));
  const body = $('#panel-body');
  body.innerHTML = '';
  ({ filters: panelFilters, connect: panelConnect, wheels: panelWheels, journeys: panelJourneys, quiz: panelQuiz, about: panelAbout })[name](body);
  body.scrollTop = 0;
  if (isMobile() && state.selected != null) { state.closingCard = true; state.cardSheet.set('closed'); state.closingCard = false; }
  state.panelSheet.set(isMobile() ? (name === 'quiz' || name === 'about' ? 'full' : 'peek') : 'full');
  app.classList.add('panel-open');
  app.dataset.panel = name;
  updateViewShift();
}

function closePanel(silent = false) {
  state.panel = null;
  $$('[data-panel]').forEach((b) => b.classList.remove('on'));
  state.closingPanel = true;
  state.panelSheet.set('closed');
  state.closingPanel = false;
  app.classList.remove('panel-open');
  delete app.dataset.panel;
  updateViewShift();
  void silent;
}

// ---- Explore: filters and legend
function panelFilters(body) {
  const { graph } = state;
  const tc = {}, ec = {};
  for (const n of graph.nodes) { tc[n.type] = (tc[n.type] || 0) + 1; ec[n.era] = (ec[n.era] || 0) + 1; }
  body.innerHTML = `
    <h3 class="panel-title">Explore the cosmos</h3>
    <p class="panel-lede">Each star's colour shows its kind; its size shows how many threads it holds. Turn kinds and ages on or off to reshape the sky.</p>
    <div class="filter-head"><h4>Kinds</h4><span><button class="link" data-all="types">All</button> · <button class="link" data-none="types">None</button></span></div>
    <div class="legend">${graph.schema.types.map((t) => `
      <button class="legend-row ${state.types.has(t.key) ? 'on' : ''}" data-type="${t.key}" style="--c:${t.color}" aria-pressed="${state.types.has(t.key)}">
        <span class="dot"></span><span class="lg-label">${esc(t.label)}</span><span class="lg-count" data-count-type="${t.key}">${tc[t.key] || 0}</span></button>`).join('')}
    </div>
    <div class="filter-head"><h4>Ages</h4><span><button class="link" data-all="eras">All</button> · <button class="link" data-none="eras">None</button></span></div>
    <div class="era-chips">${graph.schema.eras.map((e) => `
      <button class="era-chip ${state.eras.has(e.key) ? 'on' : ''}" data-era="${e.key}" title="${esc(e.blurb)}" aria-pressed="${state.eras.has(e.key)}">${esc(e.label)} <span>${ec[e.key] || 0}</span></button>`).join('')}
    </div>
    <p class="filter-status" id="filter-status"></p>
    <div class="filter-head"><h4>Galaxies</h4></div>
    <div class="galaxy-list">${graph.schema.galaxies.map((g) => `
      <button class="galaxy-row" data-galaxy="${g.id}" style="--c:${g.color}"><span class="neb"></span><span><b>${esc(g.name)}</b><small>${esc(g.subtitle)}</small></span></button>`).join('')}
    </div>
    <div class="filter-head"><h4>Threads</h4></div>
    <p class="panel-note">Threads are typed and directional: parent of, consort of, avatar of, form of, devotee of, guru of, ally of, opposed, slain by, mount of, author of, teaches, embodies, appears in, abides in. Open any star to see its threads grouped by relation.</p>`;
  body.addEventListener('click', (e) => {
    const t = e.target.closest('[data-type]'), er = e.target.closest('[data-era]'), g = e.target.closest('[data-galaxy]');
    if (t) { toggleSet(state.types, t.dataset.type); t.classList.toggle('on'); t.setAttribute('aria-pressed', t.classList.contains('on')); applyFilters(); }
    if (er) { toggleSet(state.eras, er.dataset.era); er.classList.toggle('on'); er.setAttribute('aria-pressed', er.classList.contains('on')); applyFilters(); }
    const all = e.target.closest('[data-all]')?.dataset.all, none = e.target.closest('[data-none]')?.dataset.none;
    if (all || none) {
      const key = all || none, set = state[key];
      const keys = key === 'types' ? graph.schema.types.map((x) => x.key) : graph.schema.eras.map((x) => x.key);
      set.clear(); if (all) keys.forEach((k) => set.add(k));
      $$(key === 'types' ? '[data-type]' : '[data-era]', body).forEach((b) => { b.classList.toggle('on', !!all); b.setAttribute('aria-pressed', !!all); });
      applyFilters();
    }
    if (g) {
      if (state.cosmos.layoutKey !== 'galaxy') setLayout('galaxy');
      const members = graph.nodes.map((m, i) => (m.galaxy === g.dataset.galaxy ? i : -1)).filter((i) => i >= 0);
      if (state.selected != null) deselect();
      setTimeout(() => state.cosmos.frameNodes(members, { pad: 1.1 }), state.cosmos.morph ? 2650 : 0);
      if (isMobile()) closePanel();
    }
  });
  updateFilterCounts();
}
function toggleSet(set, k) { set.has(k) ? set.delete(k) : set.add(k); }
function updateFilterCounts() {
  const s = $('#filter-status');
  if (s) s.textContent = state.visibleCount === state.graph.N ? `All ${state.graph.N} stars shown` : `${state.visibleCount} of ${state.graph.N} stars shown`;
}

// ---- Connect any two
function panelConnect(body) {
  const { graph } = state;
  body.innerHTML = `
    <h3 class="panel-title">Connect any two</h3>
    <p class="panel-lede">Choose two stars. The cosmos finds the most meaningful chain between them, favouring kinship, devotion and teaching over mere mentions.</p>
    <div class="connect-fields">
      <div class="field"><label for="connect-from">From</label><input id="connect-from" placeholder="e.g. Hanuman" /><ul class="results" id="connect-from-results"></ul></div>
      <button class="swap" id="connect-swap" aria-label="Swap">⇅</button>
      <div class="field"><label for="connect-to">To</label><input id="connect-to" placeholder="e.g. Brahman" /><ul class="results" id="connect-to-results"></ul></div>
    </div>
    <div class="connect-actions">
      <button class="btn gold" id="connect-go">Connect</button>
      <button class="btn ghost" id="connect-random">Surprise me</button>
    </div>
    <div class="connect-ideas">Try: ${[['hanuman', 'vishnu'], ['ravana', 'arjuna'], ['nachiketa', 'krishna'], ['mirabai', 'ganga'], ['kali', 'valmiki']].filter(([a, b]) => graph.idx(a) != null && graph.idx(b) != null).map(([a, b]) => `<button class="link" data-pair="${a},${b}">${esc(graph.nodes[graph.idx(a)].name)} to ${esc(graph.nodes[graph.idx(b)].name)}</button>`).join(' · ')}</div>
    <div class="path-result" id="path-result"></div>`;
  const from = new SearchBox($('#connect-from'), $('#connect-from-results'), graph, (i) => { from.set(i); if (to.value == null) $('#connect-to').focus(); });
  const to = new SearchBox($('#connect-to'), $('#connect-to-results'), graph, (i) => { to.set(i); });
  state.connectFrom = from; state.connectTo = to;
  if (state.path) { from.set(state.path.a); to.set(state.path.b); renderPathSteps(state.path, true); }
  else if (state.selected != null) from.set(state.selected);
  $('#connect-swap').addEventListener('click', () => { const a = from.value, b = to.value; from.set(b); to.set(a); });
  $('#connect-go').addEventListener('click', () => {
    if (from.value == null || to.value == null) { toast('Choose two stars first'); return; }
    if (from.value === to.value) { toast('Choose two different stars'); return; }
    runPath(from.value, to.value);
  });
  $('#connect-random').addEventListener('click', () => {
    const [a, b] = randomPair();
    from.set(a); to.set(b); runPath(a, b);
  });
  body.addEventListener('click', (e) => {
    const p = e.target.closest('[data-pair]');
    if (p) { const [a, b] = p.dataset.pair.split(',').map((x) => graph.idx(x)); from.set(a); to.set(b); runPath(a, b); }
    const n = e.target.closest('.path-step [data-node]');
    if (n) select(+n.dataset.node, { keepPanel: true });
    if (e.target.closest('#path-replay')) runPath(state.path.a, state.path.b);
    if (e.target.closest('#path-clear')) exitMode();
  });
  hoverPreview(body);
}

function randomPair() {
  const { graph } = state;
  for (let k = 0; k < 60; k++) {
    const a = Math.floor(Math.random() * graph.N), b = Math.floor(Math.random() * graph.N);
    if (a === b || graph.nodes[a].galaxy === graph.nodes[b].galaxy) continue;
    if (graph.nodes[a].deg < 2 || graph.nodes[b].deg < 2) continue;
    const p = graph.shortestPath(a, b);
    if (p && p.length >= 4 && p.length <= 8) return [a, b];
  }
  return [graph.idx('hanuman'), graph.idx('brahman')];
}

async function runPath(a, b) {
  const { graph, cosmos, labels } = state;
  const chain = graph.shortestPath(a, b);
  if (!chain) { toast('No path between these stars yet'); return; }
  const run = ++state.pathRun;
  if (state.mode === 'journey') stopJourney(true);
  if (state.selected != null) { state.selected = null; cosmos.select(null); state.closingCard = true; state.cardSheet.set('closed'); state.closingCard = false; app.classList.remove('card-open'); }
  state.mode = 'path';
  app.dataset.mode = 'path';
  labels.mode = 'path';
  state.path = { a, b, chain };
  setHash(`from=${graph.nodes[a].id}&to=${graph.nodes[b].id}`);
  const ids = chain.map((s) => s.node);
  applyFilters(false);
  cosmos.clearTrails();
  cosmos.setEdgeHighlight(null);
  cosmos.setHighlights(null);
  cosmos.setFocus(new Set(ids), 0.1);
  labels.setForced(ids, []);
  cosmos.pauseIdle = true; cosmos.setIdle(false);
  renderPathSteps(state.path, false);
  updateModeChip();
  if (isMobile()) state.panelSheet.set('peek');
  cosmos.frameNodes(ids, { pad: isMobile() ? 2.3 : 1.45, duration: 1700 });
  if (isMobile()) setTimeout(() => $('#path-result')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 300);
  await wait(1500);
  if (run !== state.pathRun) return;
  const lit = new Set();
  for (let k = 0; k < chain.length; k++) {
    if (run !== state.pathRun) return;
    lit.add(chain[k].node);
    cosmos.setHighlights(lit);
    labels.setForced(ids, [...lit]);
    revealStep(k);
    if (k < chain.length - 1) {
      cosmos.addTrail(chain[k].node, chain[k + 1].node, { duration: 950, radius: 0.9, scale: pathScale() });
      await wait(1050);
    }
  }
  await wait(400);
  if (run !== state.pathRun) return;
  $('#path-summary')?.classList.add('show');
  cosmos.setHighlights(new Set([a, b]));
}

function pathScale() {
  // keep the golden thread legible however far the camera pulls back to frame the chain
  const ids = state.path.chain.map((s) => s.node), c = state.cosmos;
  let r = 0; const a = c.starWorld(ids[0]).clone();
  for (const i of ids) r = Math.max(r, a.distanceTo(c.starWorld(i)));
  return Math.max(1, Math.min(3.2, r / 160));
}

function redrawTrails() {
  const { cosmos, graph } = state;
  cosmos.clearTrails();
  if (state.mode === 'path' && state.path) {
    const c = state.path.chain;
    for (let k = 0; k < c.length - 1; k++) cosmos.addTrail(c[k].node, c[k + 1].node, { duration: 1, radius: 0.9, scale: pathScale() });
  }
  if (state.mode === 'journey' && state.journey) {
    const st = state.journey.def.steps;
    for (let k = 1; k <= state.journey.step; k++) {
      const p = graph.idx(st[k - 1].node), q = graph.idx(st[k].node);
      if (p !== q) cosmos.addTrail(p, q, { duration: 1, radius: 0.55, color: '#CFC6F5', opacity: 0.6 });
    }
  }
}

function stepRelationText(step) {
  if (!step.via) return '';
  return state.graph.relLabel(step.via.r, step.via.dir);
}

function renderPathSteps(path, revealed) {
  const { graph } = state;
  const box = $('#path-result');
  if (!box) return;
  const c = path.chain;
  const summary = c.map((s, k) => (k ? ` <span class="rel">${esc(stepRelationText(s))}</span> ` : '') + `<b>${esc(graph.nodes[s.node].name)}</b>`).join('');
  box.innerHTML = `
    <div class="path-head"><span>${c.length - 1} ${c.length - 1 === 1 ? 'step' : 'steps'} across the cosmos</span>
      <span><button class="link" id="path-replay">Replay</button> · <button class="link" id="path-clear">Clear</button></span></div>
    <ol class="path-steps">${c.map((s, k) => `
      <li class="path-step ${revealed ? 'show' : ''}" data-k="${k}">
        ${k ? `<div class="path-rel"><span class="arrow">↓</span>${esc(stepRelationText(s))}${s.via.note ? `<small>${esc(s.via.note)}</small>` : ''}</div>` : ''}
        <div class="path-node">${chip(graph, s.node)}<span class="path-type">${esc(graph.types.get(graph.nodes[s.node].type).short)}</span></div>
      </li>`).join('')}
    </ol>
    <p class="path-summary ${revealed ? 'show' : ''}" id="path-summary">${summary}</p>`;
}
function revealStep(k) { $(`.path-step[data-k="${k}"]`)?.classList.add('show'); }

function exitMode() {
  const { cosmos, labels } = state;
  state.pathRun++;
  if (state.mode === 'journey') stopJourney(true);
  state.mode = 'explore';
  delete app.dataset.mode;
  labels.mode = 'explore';
  state.path = null;
  cosmos.clearTrails();
  cosmos.setHighlights(null);
  if (state.selected != null) select(state.selected, { fly: false, keepPanel: true });
  else { cosmos.setFocus(null); labels.setForced([]); setHash(''); cosmos.pauseIdle = false; }
  applyFilters(false);
  $('#narration').classList.remove('show');
  updateViewShift();
  if (state.panel === 'connect') { const r = $('#path-result'); if (r) r.innerHTML = ''; }
}

// ---- Journeys
// ---- Wheels: time, life and the subtle body
const WHEEL_ICONS = {
  ages: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="2.2" /><path d="M12 3.5v6.3M12 14.2v6.3M3.5 12h6.3M14.2 12h6.3" /></svg>',
  samsara: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="3" /><path d="M12 3.5v5.5M20.5 12H15M12 20.5V15M3.5 12H9" /><circle cx="12" cy="3.5" r="1.3" /><circle cx="18" cy="6" r="1" /><circle cx="6" cy="18" r="1" /></svg>',
  sky: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" /><path d="M13.6 7.6a4.6 4.6 0 1 0 2.8 8.4a3.8 3.8 0 1 1 -2.8 -8.4z" /><path d="M8.2 7.2v2M7.2 8.2h2" /></svg>',
  chakras: '<svg viewBox="0 0 24 24"><path d="M12 2.5v19" /><circle cx="12" cy="4" r="1.6" /><circle cx="12" cy="7.5" r="1.4" /><circle cx="12" cy="10.5" r="1.4" /><circle cx="12" cy="13.5" r="1.4" /><circle cx="12" cy="16.5" r="1.4" /><circle cx="12" cy="19.5" r="1.6" /></svg>',
};
function panelWheels(body) {
  const cards = [
    ['ages', 'Wheel of the Ages', 'The yugas and cosmic time, from the life of Brahma down to this moment in Kali Yuga.'],
    ['samsara', 'Wheel of Life', 'One life through its sixteen rites and four stages, and the two roads that open at death.'],
    ['chakras', 'The Subtle Body', 'The seven lotuses along the spine, and Kundalini rising to meet Shiva.'],
    ['sky', 'Wheel of the Sky', 'The Moon\'s 27 mansions, Dhruva and the seven rishis, and where the Moon is tonight.'],
  ];
  body.innerHTML = `
    <h3 class="panel-title">Wheels</h3>
    <p class="panel-lede"><em>Chakra</em> means wheel. Four ways of seeing time, life, the self and the heavens turn.</p>
    <div class="wheel-list">${cards.map(([k, t, d]) => `<button class="wheel-card" data-wheel="${k}">${WHEEL_ICONS[k]}<span class="w-title">${t}</span><span class="w-sub">${d}</span></button>`).join('')}</div>`;
  body.addEventListener('click', (e) => { const w = e.target.closest('[data-wheel]'); if (w) state.wheels[w.dataset.wheel].open(); });
}

function panelJourneys(body) {
  const { graph } = state;
  body.innerHTML = `
    <h3 class="panel-title">Guided journeys</h3>
    <p class="panel-lede">Travel star to star with a narrator. Use the arrows, or let the journey play.</p>
    <div class="journey-list">${graph.data.journeys.map((j) => `
      <button class="journey-card" data-journey="${j.id}">
        <span class="j-title">${esc(j.title)}</span>
        <span class="j-sub">${esc(j.subtitle)}</span>
        <span class="j-meta">${j.steps.length} stars</span>
      </button>`).join('')}</div>`;
  body.addEventListener('click', (e) => { const j = e.target.closest('[data-journey]'); if (j) startJourney(j.dataset.journey); });
}

function startJourney(id, step = 0) {
  const { graph, cosmos } = state;
  const def = graph.data.journeys.find((j) => j.id === id);
  if (!def) return;
  state.pathRun++;
  if (state.selected != null) deselect();
  closePanel();
  state.mode = 'journey';
  app.dataset.mode = 'journey';
  state.path = null;
  cosmos.clearTrails();
  cosmos.setHighlights(null);
  state.journey = { def, step: -1, visited: [], playing: false };
  cosmos.pauseIdle = true; cosmos.setIdle(false);
  journeyStep(step, true);
}

function journeyStep(k, intro = false) {
  const { graph, cosmos, labels } = state;
  const j = state.journey;
  if (!j) return;
  k = Math.max(0, Math.min(j.def.steps.length - 1, k));
  if (k === j.step && !intro) return;
  const prev = j.step;
  j.step = k;
  const steps = j.def.steps;
  j.visited = [...new Set(steps.slice(0, k + 1).map((s) => graph.idx(s.node)))];
  const node = graph.idx(steps[k].node);
  if (state.selected != null) { state.selected = null; cosmos.select(null); state.closingCard = true; state.cardSheet.set('closed'); state.closingCard = false; app.classList.remove('card-open'); }
  applyFilters(false);
  const { set, edges } = neighbourhood(node);
  cosmos.setFocus(new Set([...j.visited, ...set]), 0.22);
  cosmos.setEdgeHighlight(edges);
  cosmos.setHighlights(new Set([node]));
  labels.setForced([...j.visited, ...set], [node]);
  if (k > prev && prev >= 0) {
    const p = graph.idx(steps[k - 1].node);
    if (p !== node) cosmos.addTrail(p, node, { duration: 1300, radius: 0.55, color: '#CFC6F5', opacity: 0.6, delay: 250 });
  } else if (k < prev) redrawTrails();
  cosmos.flyToNode(node, { distance: (isMobile() ? 190 : 150) + Math.sqrt(graph.nodes[node].deg) * 8 });
  setHash(`journey=${j.def.id}&step=${k + 1}`);
  renderNarration();
  clearTimeout(j.timer);
  if (j.playing) j.timer = setTimeout(() => (k < steps.length - 1 ? journeyStep(k + 1) : togglePlay(false)), 9000);
}

function renderNarration() {
  const { graph } = state;
  const j = state.journey, steps = j.def.steps, k = j.step;
  const node = graph.idx(steps[k].node), n = graph.nodes[node], t = graph.types.get(n.type);
  let rel = '';
  if (k > 0) {
    const p = graph.idx(steps[k - 1].node);
    const e = p !== node ? graph.edgeBetween(p, node) : null;
    if (e) rel = `<span class="n-rel">${esc(graph.nodes[p].name)} <i>${esc(graph.relLabel(e.r, e.dir))}</i> ${esc(n.name)}</span>`;
  }
  const el = $('#narration');
  el.innerHTML = `
    <div class="n-top"><span class="n-title">${esc(j.def.title)}</span><span class="n-count">${k + 1} / ${steps.length}</span>
      <button class="close" id="n-exit" aria-label="End journey">&times;</button></div>
    <div class="n-progress"><span style="width:${((k + 1) / steps.length) * 100}%"></span></div>
    ${k === 0 && j.def.intro ? `<p class="n-intro">${esc(j.def.intro)}</p>` : ''}
    <div class="n-node" style="--c:${t.color}"><span class="dot"></span><button class="n-name" data-node="${node}">${esc(n.name)}</button>${n.native ? `<span class="n-native">${esc(n.native)}</span>` : ''}</div>
    ${rel}
    <p class="n-text">${esc(steps[k].text)}</p>
    <div class="n-controls">
      <button class="btn ghost" id="n-prev" ${k === 0 ? 'disabled' : ''} aria-label="Previous">‹ Back</button>
      <button class="btn ghost" id="n-play">${j.playing ? 'Pause' : 'Play'}</button>
      <button class="btn ghost" id="n-more">Read the card</button>
      ${k < steps.length - 1 ? `<button class="btn gold" id="n-next">Next ›</button>` : `<button class="btn gold" id="n-done">Finish</button>`}
    </div>`;
  el.classList.add('show');
  requestAnimationFrame(updateViewShift);
  $('#n-prev').onclick = () => journeyStep(k - 1);
  if ($('#n-next')) $('#n-next').onclick = () => journeyStep(k + 1);
  if ($('#n-done')) $('#n-done').onclick = () => { exitMode(); toast('Journey complete'); };
  $('#n-exit').onclick = () => exitMode();
  $('#n-play').onclick = () => togglePlay(!j.playing);
  $('#n-more').onclick = () => select(node, { fly: false });
  el.querySelector('.n-name').onclick = () => select(node, { fly: false });
}

function togglePlay(on) {
  const j = state.journey; if (!j) return;
  j.playing = on;
  clearTimeout(j.timer);
  if (on) j.timer = setTimeout(() => journeyStep(j.step + 1), 6500);
  renderNarration();
}

function stopJourney(silent) {
  const j = state.journey;
  if (j) clearTimeout(j.timer);
  state.journey = null;
  $('#narration').classList.remove('show');
  updateViewShift();
  void silent;
}

// ---- Quiz
function panelQuiz(body) {
  const q = state.quiz && !state.quiz.done ? state.quiz : newQuiz();
  renderQuiz(body, q);
}
function newQuiz() {
  state.quiz = { qs: state.graph.quiz(8), k: 0, score: 0, answered: false, done: false };
  return state.quiz;
}
function renderQuiz(body, q) {
  const { graph } = state;
  if (q.k >= q.qs.length) {
    q.done = true;
    const verdict = q.score === q.qs.length ? 'Flawless. The rishis would approve.' : q.score >= q.qs.length * 0.6 ? 'A well-read traveller of the cosmos.' : 'Every star you open makes the next round easier.';
    body.innerHTML = `<h3 class="panel-title">Quiz complete</h3><div class="quiz-score">${q.score}<span>/ ${q.qs.length}</span></div><p class="panel-lede">${verdict}</p><button class="btn gold" id="quiz-again">Another round</button>`;
    $('#quiz-again').onclick = () => renderQuiz(body, newQuiz());
    return;
  }
  const item = q.qs[q.k];
  body.innerHTML = `
    <h3 class="panel-title">Quiz of the cosmos</h3>
    <div class="quiz-progress"><span>Question ${q.k + 1} of ${q.qs.length}</span><span>Score ${q.score}</span></div>
    <p class="quiz-q">${esc(item.text)}</p>
    <div class="quiz-options">${item.options.map((o) => {
      const n = graph.nodes[o], t = graph.types.get(n.type);
      return `<button class="quiz-opt" data-opt="${o}" style="--c:${t.color}"><span class="dot"></span>${esc(n.name)}</button>`;
    }).join('')}</div>
    <div class="quiz-feedback" id="quiz-feedback"></div>
    <p class="panel-note">Questions are drawn from the threads of the graph itself, so every round is different.</p>`;
  body.querySelector('.quiz-options').addEventListener('click', (e) => {
    const b = e.target.closest('[data-opt]');
    if (!b || q.answered) return;
    q.answered = true;
    const pick = +b.dataset.opt, right = pick === item.answer;
    if (right) q.score++;
    $$('.quiz-opt', body).forEach((x) => {
      x.disabled = true;
      if (+x.dataset.opt === item.answer) x.classList.add('right');
      else if (x === b) x.classList.add('wrong');
    });
    const ed = item.edge && graph.edges[item.edge.k];
    const sentence = ed ? `<b>${esc(graph.nodes[ed.s].name)}</b> <span class="rel">${esc(graph.rels[ed.r].forward)}</span> <b>${esc(graph.nodes[ed.t].name)}</b>` : '';
    const note = item.edge && graph.edges[item.edge.k].note;
    $('#quiz-feedback', body).innerHTML = `
      <p class="${right ? 'ok' : 'no'}">${right ? 'Correct.' : 'Not quite.'}</p><p class="quiz-fact">${sentence}${note ? ` <small>${esc(note)}</small>` : ''}</p>
      <div class="quiz-actions"><button class="btn ghost" id="quiz-show">See it in the cosmos</button><button class="btn gold" id="quiz-next">${q.k < q.qs.length - 1 ? 'Next question' : 'See score'}</button></div>`;
    $('#quiz-show').onclick = () => { select(item.answer, { keepPanel: !isMobile() }); state.cosmos.setEdgeHighlight(item.edge ? new Set([item.edge.k]) : null); };
    $('#quiz-next').onclick = () => { q.k++; q.answered = false; renderQuiz(body, q); };
  });
}

// ---- About
function panelAbout(body) {
  const { graph } = state;
  body.innerHTML = `
    <h3 class="panel-title">About this cosmos</h3>
    <p class="panel-lede">Sanatan Cosmos maps the living tradition of Sanatan Dharma as a sky: ${graph.N} stars and ${graph.edges.length} threads, gathered into ${graph.schema.galaxies.length} galaxies.</p>
    <h4>How to read it</h4>
    <p>Colour shows a star's kind; size shows how many threads it holds. Threads are typed and directional, so Hanuman is a <i>devotee of</i> Rama, and Rama is an <i>avatar of</i> Vishnu. Use <b>Arrange</b> to regroup the stars by galaxy, by kind, or in time.</p>
    <h4>Ages</h4>
    <ul class="about-eras">${graph.schema.eras.map((e) => `<li><b>${esc(e.label)}</b> ${esc(e.blurb)}</li>`).join('')}</ul>
    <p>Ages follow traditional placement. Where scholars date a text differently, its card says so.</p>
    <h4>Sources and care</h4>
    <p>Every figure and relationship is drawn from the Vedas, Upanishads, Itihasas, Puranas, the darshana sutras, and the recorded lives and works of the saints. Where tellings differ, the card names the tradition rather than choosing one. Nothing is invented; if something seems wrong, it can be corrected in plain text.</p>
    <h4>Connect any two</h4>
    <p>Paths are weighted: kinship, avatars, forms, devotion and teaching are strong bonds; appearing in a text or abiding in a place are weaker. The chain you see is the most meaningful route, not merely the shortest.</p>
    <h4>Open data</h4>
    <p>The whole cosmos lives in readable YAML and CSV files in the <code>data</code> folder: one file per galaxy, one list of threads. A build script validates every edge and redraws the sky.</p>`;
}

// ------------------------------------------------------------------ routing
function handleRoute(initial) {
  const { graph } = state;
  const p = new URLSearchParams(location.hash.slice(1));
  for (const k of Object.keys(state.wheels)) if (p.has(k)) { state.wheels[k].open(); return true; }
  for (const w of Object.values(state.wheels)) if (w.isOpen) w.close();
  if (p.get('layout') && graph.schema.layouts.some((l) => l.key === p.get('layout'))) setLayout(p.get('layout'));
  if (p.get('node') && graph.idx(p.get('node')) != null) {
    if (initial) state.cosmos.camera.position.set(0, 700, 2600);
    select(graph.idx(p.get('node')));
    return true;
  }
  if (p.get('from') && p.get('to') && graph.idx(p.get('from')) != null && graph.idx(p.get('to')) != null) {
    openPanel('connect');
    const a = graph.idx(p.get('from')), b = graph.idx(p.get('to'));
    state.connectFrom.set(a); state.connectTo.set(b);
    setTimeout(() => runPath(a, b), initial ? 600 : 0);
    return true;
  }
  if (p.get('journey') && graph.data.journeys.some((j) => j.id === p.get('journey'))) {
    startJourney(p.get('journey'), Math.max(0, (+p.get('step') || 1) - 1));
    return true;
  }
  return false;
}
