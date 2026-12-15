// Sun and Moon to about a tenth of a degree (Meeus, main terms) for finding Shivaratri nights.
// A tithi is each 12° the Moon gains on the Sun; Krishna Chaturdashi is the 29th (336° to 348°).
// Maha Shivaratri: the Krishna Chaturdashi prevailing at midnight (nishita) in India, in the lunar
// month when the Sun is in sidereal Kumbha (amanta Magha, purnimanta Phalguna). Panchangs fix the
// exact day by local rules, so dates here are approximate.
const D = (x) => (x * Math.PI) / 180;
const n360 = (x) => ((x % 360) + 360) % 360;

// Main periodic terms of the Moon's longitude (Meeus, Astronomical Algorithms, table 47.A): [D, M, M', F, coefficient in 1e-6 degrees].
const TERMS = [
  [0, 0, 1, 0, 6288774], [2, 0, -1, 0, 1274027], [2, 0, 0, 0, 658314], [0, 0, 2, 0, 213618], [0, 1, 0, 0, -185116],
  [0, 0, 0, 2, -114332], [2, 0, -2, 0, 58793], [2, -1, -1, 0, 57066], [2, 0, 1, 0, 53322], [2, -1, 0, 0, 45758],
  [0, 1, -1, 0, -40923], [1, 0, 0, 0, -34720], [0, 1, 1, 0, -30383], [2, 0, 0, -2, 15327], [0, 0, 1, 2, -12528],
  [0, 0, 1, -2, 10980], [4, 0, -1, 0, 10675], [0, 0, 3, 0, 10034], [4, 0, -2, 0, 8548], [2, 1, -1, 0, -7888],
  [2, 1, 0, 0, -6766], [1, 0, -1, 0, -5163], [1, 1, 0, 0, 4987], [2, -1, 1, 0, 4036], [2, 0, 2, 0, 3994],
];

export function sunMoon(date) {
  const d = date.getTime() / 86400000 - 10957.5; // days since J2000.0
  const Lm = 218.3164477 + 13.17639648 * d, De = 297.8501921 + 12.19074912 * d, Ms = 357.5291092 + 0.98560028 * d;
  const Mm = 134.9633964 + 13.06499295 * d, F = 93.272095 + 13.22935024 * d;
  let moon = Lm;
  for (const [a, b, c, e, k] of TERMS) moon += (k / 1e6) * Math.sin(D(a * De + b * Ms + c * Mm + e * F));
  const sun = 280.46646 + 0.98564736 * d + 1.914602 * Math.sin(D(Ms)) + 0.019993 * Math.sin(D(2 * Ms));
  const ayanamsha = 23.853 + (50.29 / 3600) * (d / 365.25); // Lahiri, approximately
  const elong = n360(moon - sun);
  return { elong, tithi: Math.floor(elong / 12) + 1, moonSidereal: n360(moon - ayanamsha), sunSidereal: n360(sun - ayanamsha), lit: (1 - Math.cos(D(elong))) / 2 };
}

// Midnight in India (00:00 IST = 18:30 UTC the evening before) of the night that begins on y-m-d.
const nishita = (y, m, d) => new Date(Date.UTC(y, m, d, 18, 30));

/** Shivaratri nights (every Krishna Chaturdashi) from `from` for `days` days; each { date, maha }. */
export function shivaratris(from = new Date(), days = 400) {
  const out = [];
  for (let i = -1; i < days; i++) {
    const t = new Date(from.getTime() + i * 86400000);
    const at = nishita(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate());
    const s = sunMoon(at);
    if (s.tithi !== 29) continue;
    if (out.length && at - out[out.length - 1].date < 5 * 86400000) continue; // one night per month
    out.push({ date: at, night: new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate())), maha: s.sunSidereal >= 300 && s.sunSidereal < 330 });
  }
  // Only the first Chaturdashi with the Sun in Kumbha is Maha Shivaratri.
  for (let i = 1; i < out.length; i++) if (out[i].maha && out[i - 1].maha) out[i].maha = false;
  return out;
}

export function nextMaha(from = new Date()) {
  return shivaratris(new Date(from.getTime() - 86400000), 420).find((s) => s.maha && s.date.getTime() + 6 * 3600000 > from.getTime());
}
