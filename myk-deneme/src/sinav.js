export const DENEME_SORU = 20, DENEME_DK = 30, GECME = 60, TEST_SORU = 10;
export function karistir(l, r = Math.random) {
  const a = [...l];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
/** Şıkları karıştırır; veri dosyasında ilk şık doğrudur. */
export const hazirla = (s, r) => { const sik = karistir(s.sik, r); return { ...s, sik, dogru: sik.indexOf(s.sik[0]) }; };

/** Yarısı ortak İSG, yarısı meslek; konular dengeli dağılır. */
export function deneme(sorular, meslek, r) {
  const sec = (grup, n) => {
    const k = {}; for (const s of karistir(sorular.filter(s => s.grup === grup), r)) (k[s.konu] ??= []).push(s);
    const l = karistir(Object.values(k), r), c = [];
    for (let i = 0; c.length < n && l.some(x => x.length); i++) { const s = l[i % l.length].pop(); if (s) c.push(s); }
    return c;
  };
  return karistir([...sec('ortak', DENEME_SORU / 2), ...sec(meslek, DENEME_SORU / 2)], r).map(s => hazirla(s, r));
}
export const konuTesti = (sorular, grup, konu, cozulen, r) => {
  const l = karistir(sorular.filter(s => s.grup === grup && s.konu === konu), r);
  return l.sort((a, b) => !!cozulen[a.id] - !!cozulen[b.id]).slice(0, TEST_SORU).map(s => hazirla(s, r)); // önce görülmeyenler
};
export const puanla = o => { const d = o.sorular.filter((s, i) => o.cevap[i] === s.dogru).length; return { dogru: d, toplam: o.sorular.length, yuzde: Math.round(d / o.sorular.length * 100) }; };
/** Cevaba göre çözülen ve yanlış listelerini günceller. */
export function isle(k, soru, dogruMu) {
  k.cozulen[soru.id] = 1; const y = new Set(k.yanlis);
  dogruMu ? y.delete(soru.id) : y.add(soru.id); k.yanlis = [...y];
}
