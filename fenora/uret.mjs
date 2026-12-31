import { writeFileSync } from 'node:fs';
import { kur, mantikla, cozumler } from './src/motor.js';
let t = 20270101; const R = () => { t = t + 0x6D2B79F5 | 0; let x = Math.imul(t ^ t >>> 15, 1 | t); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
const kar = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const kom = (n, c) => { const r = Math.floor(c / n), k = c % n, o = []; if (r) o.push(c - n); if (r < n - 1) o.push(c + n); if (k) o.push(c - 1); if (k < n - 1) o.push(c + 1); return o; };
const bagli = (n, b, g) => { const h = b.flatMap((x, c) => x === g ? [c] : []), s = new Set([h[0]]), q = [h[0]]; while (q.length) for (const d of kom(n, q.pop())) if (b[d] === g && !s.has(d)) { s.add(d); q.push(d); } return s.size === h.length; };
function yap(n) {
  let c; do c = kar([...Array(n).keys()]); while (c.some((x, i) => i && Math.abs(x - c[i - 1]) < 2));
  const coz = c.map((k, r) => r * n + k), b = Array(n * n).fill(-1), ag = coz.map(() => .25 + R() * R() * 3); coz.forEach((h, i) => { b[h] = i; });
  while (b.includes(-1)) { const s = b.flatMap((x, h) => x < 0 ? kom(n, h).filter(d => b[d] >= 0).map(d => [h, b[d]]) : []); let w = s.reduce((a, [, g]) => a + ag[g], 0) * R(); const [h, g] = s.find(([, g]) => (w -= ag[g]) <= 0) || s[0]; b[h] = g; }
  for (let i = 0; i < 90; i++) { // başka çözüm kaldıkça sınırı kaydır
    const d = cozumler(n, b, 2).find(s => s.some((x, r) => x !== coz[r])); if (!d) break; let ok = false;
    for (const h of kar(d.filter(x => !coz.includes(x)))) { for (const g of kar([...new Set(kom(n, h).map(x => b[x]))].filter(g => g !== b[h]))) { const e = b[h]; b[h] = g; if (bagli(n, b, e)) { ok = true; break; } b[h] = e; } if (ok) break; }
    if (!ok) return null;
  }
  if (cozumler(n, b, 2).length !== 1) return null;
  const m = mantikla(kur(b)), en = Math.max(...b.map(g => b.filter(x => x === g).length)), tek = new Set(b.filter(g => b.filter(x => x === g).length === 1)).size;
  return m && en <= n * n * .42 && tek <= (n < 7 ? 1 : n < 8 ? 1 : 0) ? { b: b.join(''), ...m } : null;
}
function topla(n, adet) { const l = new Map(); while (l.size < adet) { const x = yap(n); if (x) l.set(x.b, x); } return [...l.values()].sort((a, b) => a.is - b.is); }
const dilim = (l, a, b, k) => { const s = l.slice(Math.floor(l.length * a), Math.ceil(l.length * b)); return Array.from({ length: k }, (_, i) => s[Math.floor(i * s.length / k)]); };
const H = {}; for (const [n, k] of [[5, 60], [6, 120], [7, 260], [8, 260], [9, 120]]) { H[n] = topla(n, k); console.log(n, 'zorluk', H[n][0].is, H[n][k >> 1].is, H[n].at(-1).is); }
const yol = [...dilim(H[5].slice(1), 0, .8, 10), ...dilim(H[6], 0, .9, 20), ...dilim(H[7], 0, .85, 30), ...dilim(H[8], .05, .9, 35), ...dilim(H[9], .05, 1, 25)];
const kul = new Set(yol), kalan = n => H[n].filter(x => !kul.has(x));
const g7 = kar(kalan(7)).slice(0, 183), g8 = kar(kalan(8)).slice(0, 183), gunluk = g7.flatMap((x, i) => [x, g8[i]]);
writeFileSync('src/bolumler.json', JSON.stringify({ egitim: H[5][0].b, yol: yol.map(x => x.b), gunluk: gunluk.map(x => x.b) }));
console.log('yol', yol.length, 'gunluk', gunluk.length, 'ayri', new Set([...yol, ...gunluk].map(x => x.b)).size);
