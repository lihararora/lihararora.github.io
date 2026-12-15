// Raktabija: every drop of his blood that touches the ground becomes another of him. Strike, and watch him multiply;
// then call Kali, whose tongue catches the blood before it falls.
export function mountRaktabija(root, data) {
  root.innerHTML = `<div class="rb-stage"><canvas aria-hidden="true"></canvas><div class="rb-count" aria-live="polite"></div></div>
    <div class="rb-copy"><p class="eyebrow">${data.ref}</p><h3>${data.title}</h3>
      <div class="tale">${data.tale.map((p) => `<p>${p}</p>`).join('')}</div>
      <div class="actions"><button type="button" class="btn" data-a="strike">Strike</button><button type="button" class="btn" data-a="kali" disabled>Call Kali</button><button type="button" class="btn quiet" data-a="reset" hidden>Again</button></div>
      <p class="rb-status" aria-live="polite">${data.start}</p>
      ${data.quote ? `<p class="quote"><span>In the text</span>${data.quote}</p>` : ''}
      <div class="meta">${data.meta || ''}</div></div>`;
  const canvas = root.querySelector('canvas'), ctx = canvas.getContext('2d');
  const count = root.querySelector('.rb-count'), status = root.querySelector('.rb-status');
  const btn = (a) => root.querySelector(`[data-a="${a}"]`);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, demons = [], drops = [], strikes = 0, kali = 0, mode = 'idle', last = performance.now();

  function size() {
    const r = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    W = r.width; H = r.height; canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function reset() {
    demons = [{ x: 0.5, y: 0.62, s: 1, born: 1 }]; drops = []; strikes = 0; kali = 0; mode = 'idle';
    btn('strike').disabled = false; btn('kali').disabled = true; btn('reset').hidden = true;
    status.textContent = data.start; count.textContent = '1';
  }
  function strike() {
    strikes++;
    // each demon bleeds; every drop that lands becomes a new demon
    const next = [];
    for (const d of demons) {
      next.push(d);
      const n = strikes < 3 ? 2 : 1;
      for (let k = 0; k < n; k++) {
        const tx = Math.min(0.96, Math.max(0.04, d.x + (Math.random() - 0.5) * 0.5)), ty = 0.45 + Math.random() * 0.48;
        drops.push({ x: d.x, y: d.y - 0.05, tx, ty, t: 0, child: { x: tx, y: ty, s: 0.55 + Math.random() * 0.45, born: 0 } });
      }
    }
    demons = next;
    if (strikes >= 2) btn('kali').disabled = false;
    if (strikes >= 5) btn('strike').disabled = true;
    status.textContent = data.steps[Math.min(strikes - 1, data.steps.length - 1)];
  }
  function callKali() {
    mode = 'kali'; btn('strike').disabled = true; btn('kali').disabled = true;
    status.textContent = data.kali;
  }
  root.querySelector('.actions').addEventListener('click', (e) => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'strike') strike(); if (a === 'kali') callKali(); if (a === 'reset') reset();
  });

  function demon(x, y, s, alpha) {
    const px = x * W, py = y * H, r = 9 * s * Math.min(1.4, W / 520);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#b3122e'; ctx.strokeStyle = 'rgba(255,120,120,0.6)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(px, py - r * 2.2, r, 0, 7); ctx.fill();                 // head
    ctx.beginPath(); ctx.moveTo(px - r * 1.3, py); ctx.lineTo(px, py - r * 1.5); ctx.lineTo(px + r * 1.3, py); ctx.closePath(); ctx.fill(); // body
    ctx.strokeStyle = '#ff9a9a'; ctx.beginPath(); ctx.moveTo(px - r * 0.7, py - r * 3); ctx.lineTo(px - r * 0.4, py - r * 3.5); ctx.moveTo(px + r * 0.7, py - r * 3); ctx.lineTo(px + r * 0.4, py - r * 3.5); ctx.stroke(); // horns
    ctx.globalAlpha = 1;
  }
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    ctx.clearRect(0, 0, W, H);
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#120612'); g.addColorStop(1, '#2a0a12');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(120,20,30,0.35)'; ctx.fillRect(0, H * 0.88, W, H * 0.12); // the battlefield
    if (mode === 'kali') kali = Math.min(1, kali + dt * (reduced ? 3 : 0.45));
    // Kali's tongue: a dark red tide spreading over the ground
    if (kali > 0) {
      const k = kali;
      ctx.fillStyle = 'rgba(20,0,10,0.92)';
      ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, H * (1 - 0.6 * k));
      for (let x = 0; x <= W; x += 20) ctx.lineTo(x, H * (1 - 0.6 * k) + Math.sin(x / 40 + now / 300) * 8);
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      ctx.fillStyle = `rgba(190,20,40,${0.4 * k})`; ctx.fillRect(0, H * (1 - 0.6 * k) - 3, W, 3);
    }
    for (const d of drops) {
      d.t = Math.min(1, d.t + dt * (reduced ? 4 : 1.4));
      const x = d.x + (d.tx - d.x) * d.t, y = d.y + (d.ty - d.y) * d.t - Math.sin(d.t * Math.PI) * 0.12;
      if (d.t < 1) { ctx.fillStyle = '#e0223f'; ctx.beginPath(); ctx.arc(x * W, y * H, 2.6, 0, 7); ctx.fill(); }
      else if (!d.done) { d.done = true; if (mode !== 'kali') demons.push(d.child); }
    }
    drops = drops.filter((d) => !d.done);
    const line = 1 - 0.6 * kali;
    for (const d of demons) {
      d.born = Math.min(1, d.born + dt * 2);
      const gone = kali > 0 && d.y > line - 0.1;
      if (gone) d.fade = Math.max(0, (d.fade ?? 1) - dt * 1.5);
      demon(d.x, d.y, d.s * (0.4 + 0.6 * d.born), d.fade ?? 1);
    }
    demons = demons.filter((d) => (d.fade ?? 1) > 0);
    count.textContent = String(demons.length);
    if (mode === 'kali' && kali >= 1 && demons.length === 0 && btn('reset').hidden) { status.textContent = data.end; btn('reset').hidden = false; }
    if (root.isConnected) requestAnimationFrame(frame);
  }
  size(); addEventListener('resize', size); reset(); requestAnimationFrame(frame);
}
