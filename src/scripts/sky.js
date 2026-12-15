// Living night sky + small page behaviours. No dependencies.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rand = (a, b) => a + Math.random() * (b - a);
  const TINTS = ['255,255,255', '255,244,220', '210,225,255', '241,213,151'];

  // ------------------------------------------------------------ background sky
  function starfield(canvas, { density = 1 / 2600, parallax = true, shooting = true, links = false } = {}) {
    const ctx = canvas.getContext('2d');
    let w, h, dpr, stars = [], meteors = [], scrollY = 0, mx = 0, my = 0, raf, last = 0, nextMeteor = performance.now() + rand(3000, 7000);

    function resize() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      w = r.width; h = r.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(w * h * density);
      stars = Array.from({ length: n }, () => {
        const z = Math.random() ** 2; // most stars far away
        return { x: Math.random() * w, y: Math.random() * h, z, r: 0.3 + z * 1.5, a: 0.25 + z * 0.65,
          tw: rand(0.4, 1.6), ph: rand(0, Math.PI * 2), tint: TINTS[(Math.random() * TINTS.length) | 0] };
      });
      if (reduced) draw(0);
    }

    function draw(t) {
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        const px = parallax ? mx * s.z * 14 : 0;
        const py = parallax ? -scrollY * s.z * 0.12 + my * s.z * 10 : 0;
        let x = (s.x + px) % w, y = (s.y + py) % h;
        if (x < 0) x += w; if (y < 0) y += h;
        const a = reduced ? s.a : s.a * (0.65 + 0.35 * Math.sin(t * 0.001 * s.tw + s.ph));
        ctx.fillStyle = `rgba(${s.tint},${a})`;
        ctx.beginPath(); ctx.arc(x, y, s.r, 0, Math.PI * 2); ctx.fill();
        if (s.r > 1.45) { // a soft halo on the brightest
          ctx.fillStyle = `rgba(${s.tint},${a * 0.12})`;
          ctx.beginPath(); ctx.arc(x, y, s.r * 4, 0, Math.PI * 2); ctx.fill();
        }
      }
      if (links) drawLinks(t);
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.life += 16; m.x += m.vx; m.y += m.vy;
        const k = 1 - m.life / m.max;
        if (k <= 0) { meteors.splice(i, 1); continue; }
        const g = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 14, m.y - m.vy * 14);
        g.addColorStop(0, `rgba(255,245,220,${0.9 * k})`); g.addColorStop(1, 'rgba(255,245,220,0)');
        ctx.strokeStyle = g; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(m.x - m.vx * 14, m.y - m.vy * 14); ctx.stroke();
      }
    }

    // Constellation threads for the mini cosmos card: link the brightest near neighbours.
    let pairs = null;
    function drawLinks(t) {
      if (!pairs) {
        const bright = stars.filter((s) => s.z > 0.45);
        pairs = [];
        for (let i = 0; i < bright.length; i++) for (let j = i + 1; j < bright.length; j++) {
          const d = Math.hypot(bright[i].x - bright[j].x, bright[i].y - bright[j].y);
          if (d < 120) pairs.push([bright[i], bright[j], d]);
        }
      }
      for (const [a, b, d] of pairs) {
        const pulse = reduced ? 0.5 : 0.5 + 0.5 * Math.sin(t * 0.0006 + a.ph);
        ctx.strokeStyle = `rgba(217,178,106,${(1 - d / 120) * 0.35 * pulse})`;
        ctx.lineWidth = 0.7;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }

    function loop(t) {
      if (shooting && t > nextMeteor) {
        const ang = rand(0.35, 0.7), sp = rand(7, 11);
        meteors.push({ x: rand(w * 0.2, w), y: rand(0, h * 0.4), vx: -Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: 0, max: rand(700, 1100) });
        nextMeteor = t + rand(6000, 14000);
      }
      if (t - last > 30) { draw(t); last = t; } // ~30fps is plenty for a sky
      raf = requestAnimationFrame(loop);
    }

    resize();
    addEventListener('resize', () => { pairs = null; resize(); });
    if (parallax) {
      addEventListener('scroll', () => { scrollY = window.scrollY; }, { passive: true });
      addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });
    }
    if (!reduced) {
      raf = requestAnimationFrame(loop);
      document.addEventListener('visibilitychange', () => {
        cancelAnimationFrame(raf);
        if (!document.hidden) raf = requestAnimationFrame(loop);
      });
    }
  }

  const sky = document.getElementById('sky');
  if (sky) starfield(sky);

  // ------------------------------------------------------------ mobile nav
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.nav');
  const setOpen = (open) => { nav?.classList.toggle('open', open); toggle?.setAttribute('aria-expanded', open); };
  toggle?.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });

  // ------------------------------------------------------------ dropdown menus (Dharma)
  const groups = document.querySelectorAll('.nav-group');
  const closeGroups = (except) => groups.forEach((g) => { if (g !== except) { g.classList.remove('open'); g.querySelector('.nav-group-btn')?.setAttribute('aria-expanded', 'false'); } });
  groups.forEach((g) => {
    const btn = g.querySelector('.nav-group-btn');
    btn?.addEventListener('click', () => { const open = !g.classList.contains('open'); closeGroups(g); g.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); });
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('.nav-group')) closeGroups(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closeGroups(); });

  // ------------------------------------------------------------ topic filters
  const filters = document.querySelectorAll('.filter');
  const rows = document.querySelectorAll('.post-row');
  const setFilter = (f) => {
    filters.forEach((b) => { const on = b.dataset.filter === f; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
    rows.forEach((r) => { r.hidden = f !== 'all' && r.dataset.topic !== f; });
  };
  filters.forEach((b) => b.addEventListener('click', () => setFilter(b.dataset.filter)));
  
  // ------------------------------------------------------------ rotating quote
  const qb = document.querySelector('.quote-big[data-quotes]');
  if (qb) {
    const list = JSON.parse(qb.dataset.quotes);
    let i = 0;
    const show = () => {
      qb.classList.add('fade');
      setTimeout(() => {
        i = (i + 1) % list.length;
        qb.querySelector('p').textContent = `\u201C${list[i].text}\u201D`;
        qb.querySelector('cite').textContent = list[i].by;
        qb.classList.remove('fade');
      }, 600);
    };
    if (!reduced && list.length > 1) setInterval(show, 9000);
  }
})();
