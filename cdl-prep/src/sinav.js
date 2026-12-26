export const GECME = 80, TEST_SORU = 10; // eyalet yazılı sınavlarında geçme notu %80 (49 CFR 383.135)
export function karistir(l, r = Math.random) {
  const a = [...l];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
/** Şıkları karıştırır; veri dosyasında ilk şık doğrudur. */
export const hazirla = (s, r) => { const sik = karistir(s.sik, r); return { ...s, sik, dogru: sik.indexOf(s.sik[0]) }; };
/** Testin konularına dengeli dağılmış sınav. Son sınavda çıkanlar mümkünse tekrar gelmez. */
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
export const puanla = o => { const d = o.sorular.filter((s, i) => o.cevap[i] === s.dogru).length, n = o.sorular.length; return { dogru: d, toplam: n, yuzde: Math.floor(d / n * 100), gerek: Math.ceil(n * GECME / 100) }; };
