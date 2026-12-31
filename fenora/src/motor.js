// Kural: her satır, sütun ve bölgede bir fener; fenerler çaprazdan bile değmez.
// b: n*n uzunlukta bölge dizisi. Hücre = satır*n + sütun.
export function kur(b) {
  const n = Math.sqrt(b.length), birim = [];
  for (let i = 0; i < n; i++) birim.push({ t: 'satir', h: b.map((_, c) => c).filter(c => Math.floor(c / n) === i) });
  for (let i = 0; i < n; i++) birim.push({ t: 'sutun', h: b.map((_, c) => c).filter(c => c % n === i) });
  for (let i = 0; i < n; i++) birim.push({ t: 'bolge', h: b.map((_, c) => c).filter(c => b[c] === i) });
  const gor = b.map((_, c) => b.map((_, d) => d).filter(d => d !== c && gorur(n, b, c, d)));
  return { n, b, birim, gor };
}
const gorur = (n, b, c, d) => { const r = Math.floor(c / n), k = c % n, s = Math.floor(d / n), m = d % n; return r === s || k === m || b[c] === b[d] || (Math.abs(r - s) <= 1 && Math.abs(k - m) <= 1); };

/** Sıradaki mantık adımı. fener: Set, kapali: Set (fener olamaz). Döner: {tur, koy|sil, birim, seviye} veya null */
export function adim(p, fener, kapali) {
  const acik = u => u.h.filter(c => !kapali.has(c) && !fener.has(c)), bekleyen = p.birim.filter(u => !u.h.some(c => fener.has(c)));
  for (const u of bekleyen) { const a = acik(u); if (a.length === 1) return { tur: 'tek', koy: a[0], birim: [u], seviye: 1 }; if (!a.length) return { tur: 'celiski', birim: [u], seviye: 0 }; }
  for (const u of bekleyen) { // bu hücre, birimin bütün yerlerini görüyorsa fener olamaz
    const a = acik(u); let ort = null;
    for (const c of a) { const g = new Set(p.gor[c]); ort = ort ? ort.filter(x => g.has(x)) : [...g]; }
    const sil = ort.filter(c => !kapali.has(c) && !fener.has(c) && !u.h.includes(c)); if (sil.length) return { tur: 'gorur', sil, birim: [u], seviye: a.length <= 3 ? 2 : 3 };
  }
  for (const k of [2, 3]) for (const [x, y] of [['bolge', 'satir'], ['bolge', 'sutun'], ['satir', 'bolge'], ['sutun', 'bolge']]) { // k birim yalnız k çizgiye sığıyorsa
    const A = bekleyen.filter(u => u.t === x).map(u => ({ u, a: acik(u) })), B = bekleyen.filter(u => u.t === y);
    for (const s of sec(A, k)) {
      const h = s.flatMap(z => z.a), hs = new Set(h), l = B.filter(u => u.h.some(c => hs.has(c))); if (l.length !== k) continue;
      const sil = l.flatMap(acik).filter(c => !hs.has(c)); if (sil.length) return { tur: 'grup', sil, birim: s.map(z => z.u), hedef: l, seviye: k + 1 };
    }
  }
  return null;
}
function* sec(l, k, i = 0, s = []) { if (s.length === k) { yield s; return; } for (let j = i; j < l.length; j++) yield* sec(l, k, j + 1, [...s, l[j]]); }

/** Yalnız mantıkla çözer; tıkanırsa null. Çözebiliyorsa çözüm tektir. */
export function mantikla(p) {
  const f = new Set(), x = new Set(); let zor = 0, is = 0;
  while (f.size < p.n) {
    const a = adim(p, f, x); if (!a || a.tur === 'celiski') return null;
    zor = Math.max(zor, a.seviye); is += a.seviye ** 2;
    if (a.koy !== undefined) { f.add(a.koy); p.gor[a.koy].forEach(c => x.add(c)); } else a.sil.forEach(c => x.add(c));
  }
  return { cozum: [...f].sort((a, b) => a - b), zor, is };
}
/** Bağımsız geri izlemeli sayım (en çok `en` çözüm). */
export function cozumler(n, b, en = 2) {
  const s = []; (function git(r, kul, bol, l) {
    if (s.length >= en) return; if (r === n) { s.push([...l]); return; }
    for (let k = 0; k < n; k++) { const c = r * n + k, o = l[r - 1]; if (kul >> k & 1 || bol >> b[c] & 1 || (r && Math.abs(o % n - k) < 2)) continue; l[r] = c; git(r + 1, kul | 1 << k, bol | 1 << b[c], l); l.length = r; }
  })(0, 0, 0, []); return s;
}
export const cozumMu = (p, f) => f.size === p.n && p.birim.every(u => u.h.filter(c => f.has(c)).length === 1) && [...f].every(c => !p.gor[c].some(d => f.has(d)));
export const cakisan = (p, f) => new Set([...f].filter(c => p.gor[c].some(d => f.has(d))));
