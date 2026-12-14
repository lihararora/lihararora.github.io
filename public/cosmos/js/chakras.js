// The Subtle Body: the seven lotuses (chakras) along the central channel, as described in the Sat-Chakra-Nirupana,
// with the channels Ida and Pingala and the rising of Kundalini. Claims and sources: docs/samsara-chakras-facts.md.

import { Lens } from './lens.js';

const SRC_SCN = 'Purnananda, Sat-Chakra-Nirupana (1577), tr. John Woodroffe (Arthur Avalon), The Serpent Power (1919)';

const CHAKRAS = [
  { key: 'muladhara', name: 'Muladhara', native: 'मूलाधार', gloss: 'root support', y: 400, petals: 4, yantra: 'square', bija: 'लं', bijaLatin: 'Lam', element: 'Earth', color: '#d0574f',
    where: 'At the base of the spine.', shape: 'a yellow square', deity: ['brahma', 'Brahma'], shakti: 'Dakini',
    extra: 'Here Kundalini sleeps, coiled three and a half times around a self-born linga, closing the mouth of the central channel.' },
  { key: 'svadhishthana', name: 'Svadhishthana', native: 'स्वाधिष्ठान', gloss: 'her own abode', y: 285, petals: 6, yantra: 'crescent', bija: 'वं', bijaLatin: 'Vam', element: 'Water', color: '#e8743b',
    where: 'At the root of the genitals.', shape: 'a white crescent moon', deity: ['vishnu', 'Vishnu'], shakti: 'Rakini' },
  { key: 'manipura', name: 'Manipura', native: 'मणिपूर', gloss: 'city of jewels', y: 165, petals: 10, yantra: 'triangle', bija: 'रं', bijaLatin: 'Ram', element: 'Fire', color: '#5f7fc7',
    where: 'At the navel.', shape: 'a red triangle, point downward', deity: ['rudra', 'Rudra'], shakti: 'Lakini' },
  { key: 'anahata', name: 'Anahata', native: 'अनाहत', gloss: 'unstruck', y: 40, petals: 12, yantra: 'hexagram', bija: 'यं', bijaLatin: 'Yam', element: 'Air', color: '#c8553d',
    where: 'At the heart. It is named for the sound that arises without anything being struck.', shape: 'a six-pointed star of two triangles', deity: [null, 'Isha'], shakti: 'Kakini' },
  { key: 'vishuddha', name: 'Vishuddha', native: 'विशुद्ध', gloss: 'pure', y: -85, petals: 16, yantra: 'circle', bija: 'हं', bijaLatin: 'Ham', element: 'Ether', color: '#9b7fc4',
    where: 'At the throat.', shape: 'a white circle like the full moon', deity: [null, 'Sadashiva'], shakti: 'Shakini' },
  { key: 'ajna', name: 'Ajna', native: 'आज्ञा', gloss: 'command', y: -200, petals: 2, yantra: 'ajna', bija: 'ॐ', bijaLatin: 'Om', element: 'Mind', color: '#e9e2cf',
    where: 'Between the eyebrows. Ida and Pingala end here.', shape: null, deity: [null, 'Shambhu'], shakti: 'Hakini' },
  { key: 'sahasrara', name: 'Sahasrara', native: 'सहस्रार', gloss: 'thousand-petalled', y: -345, petals: 1000, yantra: 'bindu', bija: '', element: 'Beyond', color: '#f1d597',
    where: 'Above the crown of the head.' },
];

export class Chakras extends Lens {
  constructor(app, graph, opts) {
    super(app, graph, { title: 'The Subtle Body', sub: 'Chakras: the seven lotuses and the rising of Kundalini', viewBox: '-500 -470 1000 940', ...opts });
    this.note = 'Tantric traditions map the subtle body in different ways. This follows the best-known scheme, from the Sat-Chakra-Nirupana.';
    this.controls.innerHTML = `<button class="btn ghost" data-act="prev" aria-label="Previous">‹ Back</button><button class="btn gold" data-act="rise">Raise Kundalini</button><button class="btn ghost" data-act="next" aria-label="Next">Next ›</button>`;
    this.buildParts();
  }

  buildParts() {
    const L = (id, label) => (id ? this.link(id, label) : label);
    const parts = {
      overview: { eyebrow: 'The subtle body', title: 'Seven lotuses', native: 'चक्र', src: SRC_SCN,
        body: () => `<p>Alongside the physical body, the tantric traditions describe a subtle one: channels (<em>nadis</em>) that carry ${L('prana', 'prana')}, and lotuses, also called chakras or "wheels", strung along the central channel.</p>
          <p>At the base, Kundalini, the power of the goddess, lies coiled asleep. Yoga wakes her and leads her up through each lotus until she unites with ${L('shiva', 'Shiva')} at the crown.</p>
          <p class="kc-here">Tap a lotus, or raise Kundalini and watch her climb.</p>` },
      nadis: { eyebrow: 'The channels', title: 'Ida, Pingala and Sushumna', src: SRC_SCN,
        body: () => `<p>Ida, on the left, is linked with the moon, and Pingala, on the right, with the sun. They wind around the central channel, Sushumna, and end near the brow. Kundalini rises through Sushumna.</p>` },
      history: { eyebrow: 'Where this map comes from', title: 'One map among several', src: 'Chakra (Wikipedia) and the scholarship it cites; Woodroffe, The Serpent Power (1919)',
        body: () => `<p>Tantric texts map the subtle body differently, with different numbers of centres. The seven-lotus scheme known today follows the Sat-Chakra-Nirupana, written by Purnananda in 1577.</p>
          <p>It became famous in English through John Woodroffe, writing as Arthur Avalon, in <em>The Serpent Power</em> (1919). The rainbow colours often used for the chakras today are a modern Western addition.</p>` },
    };
    for (const c of CHAKRAS) {
      const n = CHAKRAS.indexOf(c) + 1;
      parts[c.key] = { eyebrow: `Lotus ${n} of 7 · ${c.element}`, title: c.name, native: c.native, src: SRC_SCN,
        body: () => c.key === 'sahasrara'
          ? `<p><em>${c.gloss}</em>. ${c.where} A lotus of a thousand petals.</p><p>Here Kundalini, risen through every lotus, unites with ${L('shiva', 'Shiva')}: ${L('shakti', 'Shakti')} and Shiva become one, and the yogi is freed.</p>`
          : `<p><em>${c.gloss}</em>. ${c.where}</p>
            <p>${c.petals === 2 ? 'Two petals' : `${c.petals} petals`}${c.shape ? ` around ${c.shape}, the seat of ${c.element.toLowerCase()}` : ', the seat of the mind'}, with the seed syllable ${c.bijaLatin} (${c.bija}).${c.key === 'ajna' ? ` The syllable is ${L('om', 'Om')}.` : ''}</p>
            <p>Presiding: ${L(c.deity[0], c.deity[1])}, with the shakti ${c.shakti}.</p>
            ${c.extra ? `<p>${c.extra}</p>` : ''}` };
    }
    this.parts = parts;
    this.order = ['overview', 'nadis', ...CHAKRAS.map((c) => c.key), 'history'];
  }

  draw() {
    const bottom = CHAKRAS[0].y;
    let s = `<defs><radialGradient id="ch-glow"><stop offset="0" stop-color="#f1d597" stop-opacity=".9"/><stop offset="1" stop-color="#f1d597" stop-opacity="0"/></radialGradient></defs>`;
    s += `<ellipse class="ch-aura" cx="0" cy="20" rx="210" ry="440" />`;
    s += `<line class="ch-sushumna" data-part="nadis" x1="0" y1="${bottom + 30}" x2="0" y2="${CHAKRAS[6].y + 40}" />`;
    // Ida and Pingala cross at each lotus from the root to the brow
    const ys = CHAKRAS.slice(0, 6).map((c) => c.y);
    const nadi = (first) => {
      let d = `M0 ${ys[0]}`;
      for (let k = 0; k < ys.length - 1; k++) {
        const a = (k % 2 === 0 ? first : -first) * 78, h = ys[k] - ys[k + 1];
        d += ` C${a} ${ys[k] - h * 0.2} ${a} ${ys[k + 1] + h * 0.2} 0 ${ys[k + 1]}`;
      }
      return d;
    };
    s += `<path class="ch-nadi ida" data-part="nadis" d="${nadi(-1)}"><title>Ida</title></path><path class="ch-nadi pingala" data-part="nadis" d="${nadi(1)}"><title>Pingala</title></path>`;
    s += `<text class="ch-nadilab" x="-118" y="${(ys[1] + ys[2]) / 2}" text-anchor="end">Ida · moon</text><text class="ch-nadilab" x="118" y="${(ys[1] + ys[2]) / 2}">Pingala · sun</text>`;
    for (const c of CHAKRAS) s += this.lotus(c);
    // Kundalini coiled at the root
    let coil = '';
    for (let t = 0; t <= 3.5 * 2 * Math.PI; t += 0.2) { const r = 30 - t * 1.05; coil += `${coil ? 'L' : 'M'}${(Math.cos(t) * r).toFixed(1)} ${(bottom + 4 + Math.sin(t) * r * 0.45).toFixed(1)}`; }
    s += `<path class="ch-coil" d="${coil}" />`;
    s += `<circle class="ch-kundalini" cx="0" cy="${bottom}" r="30" fill="url(#ch-glow)" />`;
    this.g.innerHTML = s;
  }

  lotus(c) {
    const big = c.petals === 1000, R = big ? 62 : 42, cy = c.y;
    let petals = '';
    const ring = (n, r0, len, w, cls = '') => {
      for (let k = 0; k < n; k++) {
        const a = (k / n) * 360;
        petals += `<path class="ch-petal ${cls}" transform="translate(0 ${cy}) rotate(${a.toFixed(2)})" d="M0 ${-r0}c${-w} ${-len * 0.35} ${-w} ${-len * 0.8} 0 ${-len}c${w} ${len * 0.2} ${w} ${len * 0.65} 0 ${len}z" />`;
      }
    };
    if (big) { ring(48, 26, 44, 4.2); ring(48, 22, 34, 3.4, 'inner'); }
    else if (c.petals === 2) ring(2, 18, 46, 20);
    else ring(c.petals, R - 6, 26, Math.min(14, 90 / c.petals + 3));
    const y = (f) => (cy + f).toFixed(1);
    const yantra = {
      square: `<rect x="-17" y="${y(-17)}" width="34" height="34" />`,
      crescent: `<path d="M-18 ${y(-6)}a18 18 0 0 0 36 0a14 12 0 0 1 -36 0z" />`,
      triangle: `<path d="M-20 ${y(-12)}L20 ${y(-12)}L0 ${y(20)}z" />`,
      hexagram: `<path d="M0 ${y(-21)}L18 ${y(10)}L-18 ${y(10)}zM0 ${y(21)}L18 ${y(-10)}L-18 ${y(-10)}z" />`,
      circle: `<circle cx="0" cy="${cy}" r="19" />`,
      ajna: `<circle cx="0" cy="${cy}" r="17" />`,
      bindu: `<circle cx="0" cy="${cy}" r="7" class="fill" />`,
    }[c.yantra];
    return `<g class="ch-lotus" data-part="${c.key}" data-chakra="${c.key}" tabindex="0" role="button" aria-label="${c.name}" style="--c:${c.color}">
      <circle class="ch-halo" cx="0" cy="${cy}" r="${R + (big ? 40 : 30)}" />
      ${petals}<circle class="ch-disc" cx="0" cy="${cy}" r="${big ? 26 : R - 8}" />
      <g class="ch-yantra">${yantra}</g>
      ${c.bija ? `<text class="ch-bija" x="0" y="${y(1)}" text-anchor="middle" dominant-baseline="middle">${c.bija}</text>` : ''}
      <text class="ch-name" x="${big ? 120 : 92}" y="${y(-4)}">${c.name}</text>
      <text class="ch-gloss" x="${big ? 120 : 92}" y="${y(20)}">${c.gloss}</text>
      <text class="ch-el" x="${big ? -120 : -92}" y="${y(6)}" text-anchor="end">${c.element}</text>
      <title>${c.name}: ${c.gloss}</title></g>`;
  }

  action(act) {
    if (act === 'prev') this.step(-1);
    if (act === 'next') this.step(1);
    if (act === 'rise') this.rising ? this.stopTour() : this.rise();
  }

  rise() {
    const dot = this.g.querySelector('.ch-kundalini'), lotuses = [...this.g.querySelectorAll('.ch-lotus')];
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.$('[data-act="rise"]').textContent = 'Stop';
    lotuses.forEach((l) => l.classList.remove('lit'));
    this.g.classList.remove('union');
    this.g.querySelector('.ch-coil').classList.add('uncoiled');
    const per = reduce ? 1 : 2300, from = CHAKRAS[0].y, t0 = performance.now();
    let shown = -1;
    this.rising = true;
    const frame = (now) => {
      if (!this.rising) return;
      const t = (now - t0) / per, k = Math.min(CHAKRAS.length - 1, Math.floor(t));
      const f = Math.min(1, t - k), yA = CHAKRAS[k].y, yB = CHAKRAS[Math.min(k + 1, CHAKRAS.length - 1)].y;
      const yNow = t >= CHAKRAS.length - 1 ? CHAKRAS[6].y : yA + (yB - yA) * Math.min(1, f * 1.6);
      dot.setAttribute('cy', yNow.toFixed(1));
      if (k !== shown) { shown = k; lotuses[k].classList.add('lit'); this.show(CHAKRAS[k].key); }
      if (t >= CHAKRAS.length - 1 + 0.6) { this.g.classList.add('union'); this.rising = false; this.$('[data-act="rise"]').textContent = 'Raise again'; return; }
      this.raf = requestAnimationFrame(frame);
    };
    dot.setAttribute('cy', from);
    this.raf = requestAnimationFrame(frame);
  }

  stopTour() {
    if (!this.rising) return;
    this.rising = false;
    cancelAnimationFrame(this.raf);
    this.$('[data-act="rise"]').textContent = 'Raise Kundalini';
  }
}
