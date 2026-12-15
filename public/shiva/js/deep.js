// Deep dives inside the act chapters: "Born of Shiva" (Na) and "Masks" (Va).
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent?.append(e); return e; };
const wrap = (s, n) => s.split(' ').reduce((lines, w) => { const l = lines[lines.length - 1]; if (l && (l + ' ' + w).length <= n) lines[lines.length - 1] = l + ' ' + w; else lines.push(w); return lines; }, []);

export function mountBorn(root, born, alone, go) {
  root.innerHTML = `<div class="dd-head"><p class="eyebrow">Born of Shiva</p><h3>What came from his body</h3>
    <p>Again and again in the Purana, beings and things are born from Shiva himself: from his eye, his hair, his tears, his sweat. Tap one to read its story.</p></div>`;
  const svg = el('svg', { viewBox: '-540 -330 1080 660', class: 'born', role: 'img', 'aria-label': 'What was born from Shiva\'s body' }, root);
  const n = born.length;
  el('ellipse', { rx: 330, ry: 230, class: 'born-orbit' }, svg);
  born.forEach((b, i) => {
    const a = (-90 + (360 * i) / n) * (Math.PI / 180);
    const x = 330 * Math.cos(a), y = 230 * Math.sin(a);
    const ix = 104 * Math.cos(a), iy = 104 * Math.sin(a);
    el('line', { x1: ix, y1: iy, x2: x * 0.86, y2: y * 0.86, class: 'born-spoke' }, svg);
    const g = el('g', { class: 'born-node', tabindex: 0, role: 'link', 'aria-label': `${b.from}: ${b.what}` }, svg);
    el('circle', { cx: x, cy: y, r: 9, class: 'born-dot' }, g);
    const left = x < -30; // the top and bottom points take their text on the right
    const tx = x + (left ? -18 : 18), anchor = left ? 'end' : 'start';
    const ty = y - 10;
    const t = el('text', { x: tx, y: ty, 'text-anchor': anchor, class: 'born-from' }, g); t.textContent = b.from;
    wrap(b.what, 24).forEach((line, k) => { const w = el('text', { x: tx, y: ty + 22 + k * 19, 'text-anchor': anchor, class: 'born-what' }, g); w.textContent = line; });
    const r2 = el('text', { x: tx, y: ty + 22 + wrap(b.what, 24).length * 19 + 2, 'text-anchor': anchor, class: 'born-ref' }, g); r2.textContent = b.ref;
    g.addEventListener('click', () => go(b.id));
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(b.id); });
  });
  el('circle', { r: 86, class: 'born-hub' }, svg);
  const h = el('text', { y: 4, class: 'born-hubtxt' }, svg); h.textContent = 'शिव';
  const h2 = el('text', { y: 34, class: 'born-hubsub' }, svg); h2.textContent = 'Shiva';
  // On phones the diagram is too small to read, so the same list is shown as text.
  const list = document.createElement('ol');
  list.className = 'born-list';
  list.innerHTML = born.map((b) => `<li><button type="button" data-go="${b.id}"><b>${b.from}</b><span>${b.what}</span><i>${b.ref}</i></button></li>`).join('');
  list.addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); });
  root.append(list);
  const p = document.createElement('p');
  p.className = 'born-alone';
  p.innerHTML = `And one born entirely without him: <button type="button" class="link">${alone.what}</button> <span>(${alone.ref})</span>`;
  p.querySelector('button').addEventListener('click', () => go(alone.id));
  root.append(p);
}

export function mountMasks(root, masks, go) {
  root.innerHTML = `<div class="dd-head"><p class="eyebrow">Masks</p><h3>Who was really there?</h3>
    <p>Concealment is one of Shiva's five acts. Each card below is what someone in the Purana saw. Turn it over to see who it really was.</p></div>
    <div class="masks">${masks.map((m, i) => `<button type="button" class="mask" data-i="${i}" aria-pressed="false">
      <span class="mask-in"><span class="mask-face"><span class="mask-q">Who is this?</span><span class="mask-seen">${m.seen}</span></span>
      <span class="mask-back"><span class="mask-real">${m.real}</span><span class="mask-ref">${m.ref}</span><span class="mask-go" data-go="${m.id}">Read the story</span></span></span></button>`).join('')}</div>`;
  root.querySelectorAll('.mask').forEach((b) => b.addEventListener('click', (e) => {
    const goTo = e.target.closest('[data-go]');
    if (goTo && b.classList.contains('turned')) { go(goTo.dataset.go); return; }
    b.classList.toggle('turned'); b.setAttribute('aria-pressed', String(b.classList.contains('turned')));
  }));
}
