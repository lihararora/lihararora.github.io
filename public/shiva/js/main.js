// Shiva: Na Ma Shi Va Ya. The star at the top, then one chapter per syllable, then the seven books.
import { STORIES, ACTS, BOOKS, byId, actOf, bookOfKey } from './stories.js';
import { THREADS, BORN, BORN_OF_PARVATI, MASKS } from './acts.js';
import { TRIPURA, JYOTIRLINGAS, RATRI, SOURCES } from './content.js';
import { mountStar } from './star.js';
import { mountTripura } from './tripura.js';
import { mountYatra } from './yatra.js';
import { mountRatri } from './ratri.js';
import { mountBorn, mountMasks } from './deep.js';
import { mountJoin } from '../../shakti/js/ardhanari.js';

const $ = (s, r = document) => r.querySelector(s);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = () => innerWidth <= 860;

// ------------------------------------------------------------------ a story card
function card(s, { panel } = {}) {
  const c = document.createElement('article');
  c.className = 'card' + (panel ? ' in-panel' : '');
  if (!panel && s.id) c.id = s.id;
  const book = s.book ? bookOfKey[s.book] : null, act = s.act ? actOf[s.act] : null;
  if (act) c.style.setProperty('--c', act.color);
  const links = [
    ...(s.cosmos || []).map(([id, label]) => `<a href="/cosmos/#node=${id}">${label} in the Cosmos</a>`),
    s.url ? `<a href="${s.url}" target="_blank" rel="noopener">Read the chapter ↗</a>` : '',
  ].filter(Boolean).join('');
  c.innerHTML = `
    <p class="ref">${book ? `<i class="bookdot" style="background:${book.color}"></i>` : ''}${s.ref}</p>
    <h3>${s.title}${s.deva ? `<span class="deva" lang="sa">${s.deva}</span>` : ''}</h3>
    <div class="tale">${(s.tale || []).map((p) => `<p>${p}</p>`).join('')}</div>
    ${s.quote ? `<p class="quote"><span>In the text</span>${s.quote}</p>` : ''}
    ${s.note ? `<div class="note">${s.note}</div>` : ''}
    ${links ? `<div class="meta">${links}</div>` : ''}`;
  return c;
}

function go(id) {
  closeSheet();
  const target = document.getElementById(id) || (byId[id]?.tripura && $('#tripura'));
  if (!target) return;
  target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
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
    <p class="eyebrow">How to read the star</p>
    <h2>Five syllables, five acts</h2>
    <p>Shiva's mantra has five syllables: <span class="deva">न म शि वा य</span>, Na Ma Shi Va Ya. The Purana says Shiva does five things: he creates, preserves, dissolves, conceals, and gives grace.</p>
    <p>Each point of the star is one act, with its element and one of Shiva's five faces. Every light near it is a story from the Purana whose turning point is that act. There are ${STORIES.length} of them, from all seven books.</p>
    <ul class="panel-modes">
      <li><b>Five Acts</b> shows the star.</li>
      <li><b>Seven Books</b> gathers the same lights by the book they come from.</li>
      <li><b>Follow a Life</b> draws one story as a thread across the star. Watch it pass through all five acts.</li>
    </ul>
    <p class="fine">The Purana pairs the five acts with the five elements (Vidyeshvara Samhita 10) and the five faces with the same elements (Shatarudra 1). Pairing each syllable with an element is the tradition that joins them.</p>
  </div>`;
  wirePanel();
}

function showAct(a) {
  star.highlightAct(a.key);
  const list = STORIES.filter((s) => s.act === a.key);
  panel.innerHTML = `${closeBtn}<div class="panel-act" style="--c:${a.color}">
    <div class="pa-top"><span class="pa-syl deva">${a.syl}</span><div><p class="eyebrow">${a.name} · ${a.el} · ${a.face}</p><h2>${a.act}</h2></div></div>
    <p>${a.about}</p>
    <ol class="pa-list">${list.map((s) => `<li><button type="button" data-id="${s.id}"><i style="background:${bookOfKey[s.book].color}"></i>${s.title}<span>${bookOfKey[s.book].short}</span></button></li>`).join('')}</ol>
    <a class="btn quiet" href="#${a.key}">Read the ${a.act} chapter ↓</a></div>`;
  panel.querySelectorAll('[data-id]').forEach((b) => b.addEventListener('click', () => { star.select(b.dataset.id); }));
  wirePanel(); openSheet();
}

function showStory(id, opts = {}) {
  const s = byId[id]; if (!s) return;
  const a = actOf[s.act];
  panel.innerHTML = closeBtn;
  if (!opts.thread) {
    const back = document.createElement('button');
    back.type = 'button'; back.className = 'panel-back'; back.innerHTML = `‹ ${a.syl} ${a.act}`;
    back.addEventListener('click', () => showAct(a));
    panel.append(back);
  }
  panel.append(card(s, { panel: true }));
  const more = document.createElement('a');
  const dest = s.tripura ? 'tripura' : s.twelve ? 'yatra' : s.ratri ? 'shivaratri' : id === 'ardhanari' ? 'join' : id;
  more.className = 'panel-more'; more.href = `#${dest}`;
  more.textContent = s.tripura ? 'Line up the three cities ↓' : s.twelve ? 'Walk the twelve on the map ↓' : s.ratri ? 'When is the next Shivaratri? ↓' : id === 'ardhanari' ? 'Join Shiva and Shakti ↓' : 'See it in its chapter ↓';
  more.addEventListener('click', (e) => { e.preventDefault(); go(dest); });
  panel.append(more);
  wirePanel(); if (!opts.thread) openSheet();
}

// ------------------------------------------------------------------ the act chapters
function buildActs() {
  const box = $('#acts');
  for (const a of ACTS) {
    const list = STORIES.filter((s) => s.act === a.key);
    const books = [...new Set(list.map((s) => s.book))].map((k) => bookOfKey[k]);
    const sec = document.createElement('section');
    sec.className = 'act'; sec.id = a.key; sec.style.setProperty('--c', a.color);
    sec.setAttribute('aria-label', `${a.name}: ${a.act}`);
    sec.innerHTML = `<div class="act-head">
        <span class="act-syl deva" lang="sa" aria-hidden="true">${a.syl}</span>
        <div><p class="eyebrow">${a.name} · ${a.el} · ${a.face} · ${a.skt}</p><h2>${a.act}</h2><p class="lede">${a.about}</p>
        <p class="act-books">${books.map((b) => `<span class="chip book" style="--b:${b.color}">${b.short}</span>`).join('')}</p></div>
      </div>
      <div class="cards"></div><div class="deep"></div>`;
    const cards = sec.querySelector('.cards');
    for (const s of list) if (!s.tripura) cards.append(card(s));
    box.append(sec);
  }
  mountBorn($('#na .deep'), BORN, BORN_OF_PARVATI, go);
  $('#ma .deep').innerHTML = `<div class="dd-head" id="yatra"><p class="eyebrow">Kotirudra Samhita</p><h3>Where he chose to stay</h3><p>Twelve places where Shiva stays as a linga of light. Each has its story of why he came, and why he stayed. The route follows the order of the Purana's own verse.</p></div>
    <div class="yatra-grid"><div class="yatra-map" id="yatra-map"></div><div class="yatra-panel" id="yatra-panel"></div></div>`;
  mountYatra($('#yatra-map'), $('#yatra-panel'), JYOTIRLINGAS, (s) => card({ ...s, act: 'ma' }));
  $('#shi .deep').innerHTML = '<div class="tripura" id="tripura"></div>';
  mountTripura($('#tripura'), TRIPURA);
  mountMasks($('#va .deep'), MASKS, go);
  $('#ya .deep').innerHTML = `<div class="dd-head" id="shivaratri"><p class="eyebrow">Kotirudra Samhita · ch. 38 to 40</p><h3>Shivaratri, tonight</h3></div><div class="ratri-now" id="ratri-now"></div><div class="watches" id="watches"></div>`;
  mountRatri($('#ratri-now'), $('#watches'), RATRI);
}

// ------------------------------------------------------------------ the seven books
function buildBooks() {
  $('#book-index').innerHTML = BOOKS.map((b) => {
    const list = STORIES.filter((s) => s.book === b.key);
    return `<div class="bk" style="--b:${b.color}"><div class="bk-top"><h3>${b.name}</h3><span>${b.chapters} chapters · ${list.length} ${list.length === 1 ? 'story' : 'stories'} here</span></div>
      <p>${b.about}</p><div class="bk-chips">${list.map((s) => `<button type="button" class="chip" data-go="${s.tripura ? 'tripura' : s.id}" style="--a:${actOf[s.act].color}"><i></i>${s.title}</button>`).join('')}</div></div>`;
  }).join('');
  $('#book-index').addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); });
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
const star = mountStar($('#star-root'), {
  controls: $('#star-controls'),
  acts: ACTS, books: BOOKS, stories: STORIES, threads: THREADS,
  onSelect: (id, opts) => showStory(id, opts), onAct: showAct, onHub: () => { star.highlightAct(null); showHub(); openSheet(); },
});
showHub();
buildActs();
buildBooks();
mountJoin($('#join'), {
  here: 'shiva',
  text: `<p>Brahma's creatures would not multiply, because the female had not yet come forth from Shiva. So Shiva appeared to him half man and half woman, and then let the Goddess step out of his own body. She gave Brahma the power to create women, and agreed to be born as Daksha's daughter (Shatarudra Samhita 3).</p>
    <p>Shiva is never without her. Drag the line to see the one become two, and the two become one again.</p>`,
});
$('#foot-sources').innerHTML = SOURCES.replace(' Lessons marked "a reading of the story" are interpretation; the others are stated in the text.', ' Which act each story sits under is this page\'s reading: most stories pass through several.');
watchNav();
if (!location.hash || location.hash === '#star') star.intro();
else requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
