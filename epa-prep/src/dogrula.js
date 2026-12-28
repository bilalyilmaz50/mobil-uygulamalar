// Veri dosyası bu denetimden geçmezse uygulama onu REDDEDER ve elindeki son geçerli veriyle çalışır.
const metin = (x, n = 400) => typeof x === 'string' && x.trim().length > 0 && x.length <= n;
export function dogrula(v) {
  const h = [], ist = (k, m) => { if (!k) h.push(m); };
  try {
    ist(Number.isInteger(v.surum) && v.surum > 2026000000, 'surum');
    ist(/^20\d\d-\d\d-\d\d$/.test(v.tarih), 'tarih');
    ist(v.testler.length === 4, 'test sayısı'); const id = new Set(), soru = new Set();
    for (const g of ['core', 'type1', 'type2', 'type3']) ist(v.testler.some(t => t.id === g), 'eksik test ' + g);
    for (const t of v.testler) {
      ist(metin(t.id, 12) && metin(t.ad, 40) && metin(t.bilgi), 'test ' + t.id);
      ist(Number.isInteger(t.soru) && t.soru === 25 && v.sorular.filter(s => s.grup === t.id).length >= t.soru, 'soru sayısı ' + t.id);
      for (const k of Object.keys(t.konular)) ist(metin(t.konular[k], 60) && v.sorular.filter(s => s.grup === t.id && s.konu === k).length >= 8, `az soru ${t.id}/${k}`);
    }
    ist(v.sayilar.length >= 3 && v.sayilar.every(b => metin(b.baslik, 90) && b.satir.length && b.satir.every(r => r.length === 2 && metin(r[0], 120) && metin(r[1], 60))), 'sayilar');
    const pt = v.pt; ist(pt.sicaklik.length > 20 && pt.sicaklik.every((x, i) => !i || x - pt.sicaklik[i - 1] === 5), 'pt sıcaklık'); ist(pt.gaz.length >= 8, 'pt gaz');
    for (const g of pt.gaz) for (const l of [g.b, g.d]) if (l) ist(metin(g.ad, 14) && l.length === pt.sicaklik.length && l.every((x, i) => Number.isFinite(x) && x > -14.7 && (!i || x > l[i - 1])), 'pt ' + g.ad);
    ist(v.sorular.length >= 250, 'toplam soru');
    for (const s of v.sorular) {
      ist(metin(s.id, 12) && !id.has(s.id), 'tekrarlı id ' + s.id); id.add(s.id);
      const a = s.grup + s.soru; ist(metin(s.soru, 240) && !soru.has(a), 'tekrarlı soru ' + s.id); soru.add(a);
      ist(v.testler.find(t => t.id === s.grup)?.konular[s.konu], 'grup/konu ' + s.id);
      ist(s.sik.length === 4 && new Set(s.sik).size === 4 && s.sik.every(x => metin(x, 120)), 'şıklar ' + s.id);
      ist(metin(s.aciklama), 'açıklama ' + s.id); ist(metin(s.kaynak, 200), 'kaynak ' + s.id);
      ist(s.eklendi === undefined || /^20\d\d-\d\d-\d\d$/.test(s.eklendi), 'eklendi ' + s.id);
    }
  } catch (e) { h.push('biçim: ' + e.message); }
  return h;
}
