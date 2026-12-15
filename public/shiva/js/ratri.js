// Shivaratri, live: the next Maha Shivaratri, tonight's Moon, and the hunter's four watches.
import { sunMoon, shivaratris } from './tithi.js';

const fmt = (d, opts) => d.toLocaleDateString(undefined, { timeZone: 'UTC', ...opts });

function moonSvg(lit, waxing) {
  // Terminator as an ellipse: x radius shrinks to 0 at half moon.
  const r = 60, k = Math.abs(1 - 2 * lit) * r;
  const bright = lit > 0.5;
  const side = waxing ? 1 : 0; // waxing: right side lit
  const outer = `M0 ${-r} A${r} ${r} 0 0 ${side} 0 ${r}`;
  const inner = `A${k.toFixed(1)} ${r} 0 0 ${bright ? side : 1 - side} 0 ${-r}`;
  return `<svg viewBox="-80 -80 160 160" role="img" aria-label="Tonight's Moon, ${Math.round(lit * 100)} percent lit">
    <defs><radialGradient id="mglow"><stop offset="0.6" stop-color="rgba(236,231,218,0.18)"/><stop offset="1" stop-color="rgba(236,231,218,0)"/></radialGradient></defs>
    <circle r="78" fill="url(#mglow)"/><circle r="${r}" fill="#14172a" stroke="rgba(201,198,189,0.25)"/>
    <path d="${outer} ${inner} Z" fill="#ece7da"/>
    <path d="M-22 -8 h44 M-22 0 h44 M-22 8 h44" stroke="rgba(5,6,13,0.0)" /></svg>`;
}

export function mountRatri(nowRoot, watchRoot, data) {
  const now = new Date();
  const m = sunMoon(now), waxing = m.elong < 180;
  // "Tonight" is the visitor's local evening; before 6 am it still counts as last night.
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const ref = now.getHours() < 6 ? today - 86400000 : today;
  const list = shivaratris(new Date(ref - 2 * 86400000), 420);
  const maha = list.find((s) => s.maha && s.night.getTime() >= ref);
  const monthly = list.find((s) => s.night.getTime() >= ref);
  const days = (d) => Math.round((d.getTime() - ref) / 86400000); // calendar days to the night's date
  const isTonight = (s) => s && s.night.getTime() === ref;
  const tonightMaha = isTonight(maha), tonightMonthly = isTonight(monthly);
  const paksha = waxing ? 'waxing (Shukla)' : 'waning (Krishna)';
  const tithiNo = waxing ? m.tithi : m.tithi - 15;

  let big;
  if (tonightMaha) big = `Tonight is <b>Maha Shivaratri</b>.`;
  else if (tonightMonthly) big = `Tonight is a <b>Shivaratri</b>, the fourteenth night of the waning Moon.`;
  else big = `Maha Shivaratri is <b>${days(maha.night)} days</b> away.`;
  nowRoot.innerHTML = `<div class="ratri-moon">${moonSvg(m.lit, waxing)}</div>
    <div class="ratri-copy"><p class="big">${big}</p>
      <p>The next Maha Shivaratri falls on the night of <b>${fmt(maha.night, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</b>${tonightMonthly || tonightMaha ? '' : `, and the next monthly Shivaratri on <b>${fmt(monthly.night, { day: 'numeric', month: 'long' })}</b>`}.
      Tonight the Moon is ${paksha}, on day ${tithiNo} of its fortnight, ${Math.round(m.lit * 100)}% lit.</p>
      <p>${data.intro}</p>
      <p class="fine">Calculated in your browser from the positions of the Sun and Moon, for midnight in India. Local panchangs settle the exact night, so check yours.</p></div>`;

  // Which watch of the night is it now (local time)? 18-21, 21-24, 0-3, 3-6.
  const h = now.getHours();
  const watchNow = h >= 18 && h < 21 ? 0 : h >= 21 ? 1 : h < 3 ? 2 : h < 6 ? 3 : -1;
  watchRoot.innerHTML = data.watches.map((w, i) => `<article class="watch${(tonightMaha || tonightMonthly) && i === watchNow ? ' now' : ''}">
      <div class="leaves" aria-hidden="true">${'<i></i>'.repeat(i + 1)}</div>
      <p class="when">${w.when}</p><h3>${w.title}</h3><p>${w.text}</p></article>`).join('');
  const foot = document.createElement('p');
  foot.className = 'watch-foot'; foot.innerHTML = data.foot;
  watchRoot.after(foot);
}
