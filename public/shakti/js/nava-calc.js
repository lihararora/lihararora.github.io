// When is Navaratri? The nine nights begin on Shukla Pratipada, the first lunar day after the new moon,
// of amanta Ashvin (Sharad Navaratri) or amanta Chaitra (Vasanta Navaratri). An amanta month is named for the sign
// the Sun enters during it, so Ashvin is the lunar month that begins with the Sun in sidereal Kanya and sees it
// enter Tula; Chaitra begins with the Sun in Meena. Panchangs settle the exact day by local sunrise rules.
import { sunMoon } from '../../shiva/js/tithi.js';

const DAY = 86400000;
// Find the moment of new moon near a date by stepping and bisecting on the Moon-Sun elongation.
function newMoonAfter(t) {
  let a = t, ea = sunMoon(new Date(a)).elong;
  for (let i = 0; i < 40; i++) {
    const b = a + DAY, eb = sunMoon(new Date(b)).elong;
    if (eb < ea) { // wrapped past 360: new moon between a and b
      let lo = a, hi = b;
      for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (sunMoon(new Date(m)).elong > 180) lo = m; else hi = m; }
      return hi;
    }
    a = b; ea = eb;
  }
  return null;
}

// Every new moon from `from` for about `months` lunations.
function newMoons(from, months) {
  const out = []; let t = from;
  for (let i = 0; i < months; i++) { const n = newMoonAfter(t); if (!n) break; out.push(n); t = n + 2 * DAY; }
  return out;
}

// Sunrise in India is about 00:30 UTC. The festival day is the one whose sunrise falls in tithi 1. If tithi 1 begins
// after one sunrise and ends before the next, it is skipped, and the day it begins is used instead.
function pratipadaDay(newMoon) {
  for (let d = 0; d < 3; d++) {
    const day = new Date(newMoon + d * DAY), sunrise = Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), 0, 30);
    if (sunrise < newMoon) continue;
    const t = sunMoon(new Date(sunrise)).tithi;
    if (t === 1) return new Date(Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate()));
    if (t === 2) return new Date(Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate()) - DAY);
  }
  return null;
}

/** The next Navaratris after `from`: [{ kind: 'Sharad' | 'Vasanta', start: Date (UTC midnight of day 1) }]. */
export function navaratris(from = new Date(), count = 3) {
  const moons = newMoons(from.getTime() - 40 * DAY, 30), out = [];
  for (let i = 0; i < moons.length - 1; i++) {
    const s0 = sunMoon(new Date(moons[i])).sunSidereal, s1 = sunMoon(new Date(moons[i + 1])).sunSidereal;
    // the month from this new moon to the next contains the Sun's entry into Tula (180) or Mesha (0/360)
    const intoTula = s0 < 180 && s1 >= 180 && s0 >= 150;
    const intoMesha = s0 >= 330 && s1 < 30;
    if (!intoTula && !intoMesha) continue;
    const start = pratipadaDay(moons[i]);
    if (start && start.getTime() + 9 * DAY > from.getTime()) out.push({ kind: intoTula ? 'Sharad' : 'Vasanta', start });
  }
  return out.slice(0, count);
}
