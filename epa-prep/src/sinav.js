export const GECME = 70, TEST_SORU = 10, DAKIKA = 30; // 40 CFR 82 Subpart F, Ek D: her bölümde %70 (25 soruda 18)
export function karistir(l, r = Math.random) {
  const a = [...l];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
/** Şıkları karıştırır; veri dosyasında ilk şık doğrudur. */
export const hazirla = (s, r) => { const sik = karistir(s.sik, r); return { ...s, sik, dogru: sik.indexOf(s.sik[0]) }; };
/** Bölümün konularına dengeli dağılmış sınav. Son sınavda çıkanlar mümkünse tekrar gelmez. */
export function deneme(sorular, t, son = [], r) {
  const k = {}, once = s => son.includes(s.id) ? 1 : 0;
  for (const s of karistir(sorular.filter(s => s.grup === t.id), r)) (k[s.konu] ??= []).push(s);
  const l = karistir(Object.values(k), r).map(x => x.sort((a, b) => once(b) - once(a))), c = [];
  for (let i = 0; c.length < t.soru && l.some(x => x.length); i++) { const s = l[i % l.length].pop(); if (s) c.push(s); }
  return karistir(c, r).map(s => hazirla(s, r));
}
/** 10 soru: önce yeni eklenenler, sonra hiç görülmeyenler, sonra yanlışlar, en son bilinenler. d: {id: 1 doğru | 0 yanlış} */
export function calis(havuz, d, yeniTarih, r) {
  const sira = s => s.id in d ? (d[s.id] ? 3 : 2) : s.eklendi >= yeniTarih ? 0 : 1;
  return karistir(karistir(havuz, r).sort((a, b) => sira(a) - sira(b)).slice(0, TEST_SORU), r).map(s => hazirla(s, r));
}
/** Universal sınavda her bölüm ayrı geçilir; toplam puan yetmez. */
export function puanla(o) {
  const b = {}; o.sorular.forEach((s, i) => { const x = b[s.grup] ??= { dogru: 0, toplam: 0 }; x.toplam++; if (o.cevap[i] === s.dogru) x.dogru++; });
  for (const x of Object.values(b)) { x.gerek = Math.ceil(x.toplam * GECME / 100); x.gecti = x.dogru >= x.gerek; }
  const l = Object.values(b), dogru = l.reduce((a, x) => a + x.dogru, 0), toplam = o.sorular.length;
  return { bolum: b, dogru, toplam, yuzde: Math.floor(dogru / toplam * 100), gecti: l.every(x => x.gecti) };
}
/** PT tablosundan basınç (psig). alan: 'b' sıvı/kabarcık, 'd' buhar/çiy. */
export function basinc(pt, gaz, f, alan = 'b') {
  const l = (alan === 'd' && gaz.d) || gaz.b, s = pt.sicaklik, i = Math.min(s.length - 2, Math.max(0, Math.floor((f - s[0]) / 5)));
  const A = Math.log(l[i] + 14.696), B = Math.log(l[i + 1] + 14.696); return Math.exp(A + (B - A) * (f - s[i]) / 5) - 14.696;
}
export const psigYaz = p => p < -.05 ? `${(-p * 2.036).toFixed(1)} in. Hg vacuum` : `${p < 20 ? Math.max(0, p).toFixed(1) : Math.round(p)} psig`;
