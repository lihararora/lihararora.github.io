// Shakti: the Sri Yantra at the top, then the nine enclosures in three chapters (outer, middle, inner), then the
// Lord who is half woman, then her texts.
import { STORIES, TEXTS, THREADS, GODS, LIGHT, RAKTABIJA, SOURCES } from './content.js';
import { RINGS, drawSriYantra } from './sriyantra.js';
import { mountYantra, RING_COLORS } from './yantra-view.js';
import { PEETHAS } from './peethas.js';
import { mountPeethas } from './peetha-map.js';
import { mountLight } from './light.js';
import { mountRaktabija } from './raktabija.js';
import { mountMahavidyas } from './mahavidya.js';
import { mountNavaratri } from './navaratri.js';
import { mountJoin } from './ardhanari.js';

const $ = (s, r = document) => r.querySelector(s);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = () => innerWidth <= 860;
const byId = Object.fromEntries(STORIES.map((s) => [s.id, s]));
const textOf = Object.fromEntries(TEXTS.map((t) => [t.key, t]));
const SVGNS = 'http://www.w3.org/2000/svg';

// Where each story's own visual lives, if it has one.
const DEEP = [
  ['peethas', 'dd-pithas', 'Find them on the map ↓'],
  ['light', 'dd-light', 'Gather the light ↓'],
  ['raktabija', 'dd-raktabija', 'Strike, and see ↓'],
  ['mahavidya', 'dd-mahavidyas', 'Meet the ten ↓'],
  ['navaratri', 'dd-navaratri', 'When are the next nine nights? ↓'],
  ['join', 'join', 'Join them ↓'],
];
const deepOf = (s) => DEEP.find(([flag]) => s[flag]);

const TIERS = [
  { key: 'outer', rings: [1, 2, 3], name: 'The Outer Rings', eyebrow: 'Enclosures 1 to 3 · the square and the lotuses',
    about: 'At the edge of the yantra she is the world itself: the ground where her body fell, the illusion that holds even kings, the sleep that holds even Vishnu.' },
  { key: 'middle', rings: [4, 5, 6], name: 'The Middle Rings', eyebrow: 'Enclosures 4 to 6 · the rings of triangles',
    about: 'Further in she takes shape and goes to war: born of the gods\' light, armed by them, and in the end fighting alone, because every power was always hers.' },
  { key: 'inner', rings: [7, 8, 9], name: 'The Inner Rings', eyebrow: 'Enclosures 7 to 9 · toward the point',
    about: 'Near the centre the stories turn inward: desire given back, the ten forms she showed Shiva, and at the bindu the point where Shiva and Shakti are one.' },
];

// ------------------------------------------------------------------ a story card
function card(s, { panel } = {}) {
  const c = document.createElement('article');
  c.className = 'card' + (panel ? ' in-panel' : '');
  if (!panel && s.id && byId[s.id]) c.id = s.id;
  const t = s.text ? textOf[s.text] : null;
  c.style.setProperty('--c', s.ring ? RING_COLORS[s.ring - 1] : '#f08fb0');
  const links = [
    ...(s.cosmos || []).map(([id, label]) => `<a href="/cosmos/#node=${id}">${label} in the Cosmos</a>`),
    s.url ? `<a href="${s.url}" target="_blank" rel="noopener">Read the source ↗</a>` : '',
  ].filter(Boolean).join('');
  c.innerHTML = `
    <p class="ref">${t ? `<i class="bookdot" style="background:${t.color}"></i>` : ''}${s.ref}</p>
    <h3>${s.title}${s.deva ? `<span class="deva" lang="sa">${s.deva}</span>` : ''}</h3>
    <div class="tale">${(s.tale || []).map((p) => `<p>${p}</p>`).join('')}</div>
    ${s.quote ? `<p class="quote"><span>In the text</span>${s.quote}</p>` : ''}
    ${s.note ? `<div class="note">${s.note}</div>` : ''}
    ${links ? `<div class="meta">${links}</div>` : ''}`;
  return c;
}

function go(id) {
  closeSheet();
  const target = document.getElementById(id);
  if (!target) return;
  target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: target.offsetHeight > innerHeight * 0.8 ? 'start' : 'center' });
  target.classList.remove('flash'); void target.offsetWidth; target.classList.add('flash');
}

// ------------------------------------------------------------------ the side panel (a bottom sheet on phones)
const panel = $('#panel'), scrim = $('#sheet-scrim');
function openSheet() { if (!small()) return; panel.classList.add('open'); scrim.hidden = false; }
function closeSheet() { panel.classList.remove('open'); scrim.hidden = true; }
scrim.addEventListener('click', closeSheet);
const closeBtn = '<button type="button" class="panel-close" aria-label="Close">×</button>';
function wirePanel() { panel.querySelector('.panel-close')?.addEventListener('click', closeSheet); }

function showHub() {
  panel.innerHTML = `${closeBtn}<div class="panel-hub">
    <p class="eyebrow">How to read the yantra</p>
    <h2>Nine enclosures, one Goddess</h2>
    <p>The Sri Yantra is the diagram of the Goddess Lalita Tripurasundari. Four triangles point up, for Shiva; five point down, for Shakti. Woven together they make forty-three small triangles, held in lotuses and a square with four gates.</p>
    <p>Worship moves inward through nine enclosures, from the outer square to the point at the centre, the bindu, where the two are one. Every light here is a story of the Goddess, set on the enclosure it seems to belong to. There are ${STORIES.length}, from ${TEXTS.length} sources.</p>
    <ul class="panel-modes">
      <li><b>Nine Rings</b> shows the stories by enclosure. Tap a number to light that ring.</li>
      <li><b>Her Texts</b> gathers the same lights by their source.</li>
      <li><b>Follow Her</b> draws one story as a thread through the yantra.</li>
    </ul>
    <p class="fine">The triangles follow Pustynski's exact solution (2014). Which way round the triangles go is the Vamakeshvara Tantra's reading; the Lakshmidhara school reverses it. Which ring holds each story is this page's reading, not the tradition's.</p>
  </div>`;
  wirePanel();
}

function showRing(rg) {
  yantra.highlightRing(rg.key);
  const list = STORIES.filter((s) => s.ring === rg.key), color = RING_COLORS[rg.key - 1];
  const tier = TIERS.find((t) => t.rings.includes(rg.key));
  panel.innerHTML = `${closeBtn}<div class="panel-act" style="--c:${color}">
    <div class="pa-top"><span class="pa-syl">${rg.key}</span><div><p class="eyebrow">Enclosure ${rg.key} · ${rg.part}</p><h2>${rg.name}</h2></div></div>
    <p>${rg.gloss}.</p>
    <ol class="pa-list">${list.map((s) => `<li><button type="button" data-id="${s.id}"><i style="background:${textOf[s.text].color}"></i>${s.title}<span>${textOf[s.text].short}</span></button></li>`).join('')}</ol>
    <a class="btn quiet" href="#ring-${rg.key}">Read ${tier.name.toLowerCase()} ↓</a></div>`;
  panel.querySelectorAll('[data-id]').forEach((b) => b.addEventListener('click', () => yantra.select(b.dataset.id)));
  wirePanel(); openSheet();
}

function showStory(id, opts = {}) {
  const s = byId[id]; if (!s) return;
  const rg = RINGS[s.ring - 1];
  panel.innerHTML = closeBtn;
  if (!opts.thread) {
    const back = document.createElement('button');
    back.type = 'button'; back.className = 'panel-back'; back.textContent = `‹ Ring ${rg.key} · ${rg.name}`;
    back.addEventListener('click', () => showRing(rg));
    panel.append(back);
  }
  panel.append(card(s, { panel: true }));
  const d = deepOf(s), more = document.createElement('a');
  more.className = 'panel-more'; more.href = `#${d ? d[1] : id}`;
  more.textContent = d ? d[2] : 'See it in its chapter ↓';
  more.addEventListener('click', (e) => { e.preventDefault(); go(d ? d[1] : id); });
  panel.append(more);
  wirePanel(); if (!opts.thread) openSheet();
}

// ------------------------------------------------------------------ the three chapters
function miniYantra(rings) {
  const svg = document.createElementNS(SVGNS, 'svg');
  svg.setAttribute('viewBox', '-330 -330 660 660'); svg.setAttribute('class', 'tier-yantra'); svg.setAttribute('aria-hidden', 'true');
  const { rings: bands } = drawSriYantra(svg, 145);
  bands.forEach((b, i) => { if (rings.includes(i + 1)) { b.classList.add('on'); b.style.setProperty('--rc', RING_COLORS[i]); } });
  return svg;
}

function buildTiers() {
  const box = $('#tiers');
  for (const t of TIERS) {
    const sec = document.createElement('section');
    sec.className = 'act tier'; sec.id = t.key;
    sec.style.setProperty('--c', RING_COLORS[t.rings[1] - 1]);
    sec.setAttribute('aria-label', t.name);
    sec.innerHTML = `<div class="act-head"><div class="tier-mark"></div>
        <div><p class="eyebrow">${t.eyebrow}</p><h2>${t.name}</h2><p class="lede">${t.about}</p></div></div>
      <div class="rings"></div><div class="deep"></div>`;
    sec.querySelector('.tier-mark').append(miniYantra(t.rings));
    const ringsBox = sec.querySelector('.rings');
    for (const k of t.rings) {
      const rg = RINGS[k - 1], list = STORIES.filter((s) => s.ring === k);
      const wrap = document.createElement('div');
      wrap.className = 'ring-block'; wrap.id = `ring-${k}`; wrap.style.setProperty('--c', RING_COLORS[k - 1]);
      wrap.innerHTML = `<div class="ring-head"><span class="ring-num">${k}</span><div><h3>${rg.name}</h3><p>${rg.gloss} · ${rg.part}</p></div></div><div class="cards"></div>`;
      const cards = wrap.querySelector('.cards');
      for (const s of list) cards.append(card(s));
      ringsBox.append(wrap);
    }
    box.append(sec);
  }

  // Outer: where her body fell.
  $('#outer .deep').innerHTML = `<div class="dd-head" id="dd-pithas"><p class="eyebrow">The pitha lists · after D. C. Sircar</p><h3>Where her body fell</h3>
      <p>${PEETHAS.length} seats from the list of 51 that can be put on a map. They are not a route: no text orders them as a pilgrimage. A hollow ring marks a seat whose place is argued over. Some of the best-known temples of the Goddess, like Vaishno Devi, are not on the old lists at all.</p></div>
    <div class="yatra-grid"><div class="yatra-map" id="pitha-map"></div><div class="yatra-panel" id="pitha-panel"></div></div>`;
  mountPeethas($('#pitha-map'), $('#pitha-panel'), PEETHAS, (s) => card({ ...s, ring: 1 }));

  // Middle: born of light, and the demon who multiplies.
  $('#middle .deep').innerHTML = '<div class="light" id="dd-light"></div><div class="raktabija" id="dd-raktabija"></div>';
  mountLight($('#dd-light'), { ...LIGHT, gods: GODS });
  mountRaktabija($('#dd-raktabija'), RAKTABIJA);

  // Inner: the ten forms, and the nine nights.
  $('#inner .deep').innerHTML = `<div class="mahavidyas" id="dd-mahavidyas"></div>
    <div class="dd-head" id="dd-navaratri"><p class="eyebrow">Devi Kavacha · the nine nights</p><h3>Navaratri, live</h3></div><div class="navaratri" id="navaratri"></div>`;
  mountMahavidyas($('#dd-mahavidyas'), 'When Sati was refused, she showed Shiva ten forms, one at every side, until he gave way. Tap a goddess, or see how one text places them around him.', go);
  mountNavaratri($('#navaratri'));
}

// ------------------------------------------------------------------ Ardhanarishvara
function buildJoin() {
  mountJoin($('#join'), {
    here: 'shakti',
    text: `<p>Brahma's creatures would not multiply, because the female had not yet come forth from Shiva. So Shiva appeared to him half man and half woman, and then let the Goddess step out of his own body (Shiva Purana, Shatarudra Samhita 3).</p>
      <p>The Soundarya Lahari puts it the other way round: only when he is joined with Shakti can Shiva create at all. Without her, "the God is not able even to stir."</p>`,
  });
}

// ------------------------------------------------------------------ her texts
function buildTexts() {
  $('#text-index').innerHTML = TEXTS.map((t) => {
    const list = STORIES.filter((s) => s.text === t.key);
    return `<div class="bk" style="--b:${t.color}"><div class="bk-top"><h3>${t.name}</h3><span>${list.length} ${list.length === 1 ? 'story' : 'stories'} here</span></div>
      <p>${t.about}</p><div class="bk-chips">${list.map((s) => `<button type="button" class="chip" data-go="${s.id}" style="--a:${RING_COLORS[s.ring - 1]}"><i></i>${s.title}</button>`).join('')}</div></div>`;
  }).join('');
  $('#text-index').addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); });
}

// ------------------------------------------------------------------ nav highlight
function watchNav() {
  const links = [...document.querySelectorAll('.sections a')];
  const update = () => {
    let on = '';
    for (const a of links) { const s = document.getElementById(a.getAttribute('href').slice(1)); if (s && s.getBoundingClientRect().top < innerHeight * 0.35) on = a.getAttribute('href'); }
    links.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === on));
  };
  addEventListener('scroll', update, { passive: true }); update();
}

// ------------------------------------------------------------------ boot
const yantra = mountYantra($('#yantra-root'), {
  controls: $('#yantra-controls'), stories: STORIES, texts: TEXTS, threads: THREADS,
  onSelect: (id, opts) => showStory(id, opts), onRing: showRing, onHub: () => { yantra.highlightRing(null); showHub(); openSheet(); },
});
showHub();
buildTiers();
buildJoin();
buildTexts();
$('#foot-sources').innerHTML = SOURCES + ' Pitha sites follow D. C. Sircar, <i>The Sakta Pithas</i> (1948); the Mahavidyas follow David Kinsley, <i>Tantric Visions of the Divine Feminine</i> (1997).';
watchNav();
if (!location.hash || location.hash === '#yantra') yantra.intro();
else requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
