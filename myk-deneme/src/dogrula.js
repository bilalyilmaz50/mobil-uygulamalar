// Veri dosyası bu denetimden geçmezse uygulama onu REDDEDER ve elindeki son geçerli veriyle çalışır.
const metin = (x, n = 400) => typeof x === 'string' && x.trim().length > 0 && x.length <= n;
export function dogrula(v) {
  const h = [], ist = (k, m) => { if (!k) h.push(m); };
  try {
    ist(Number.isInteger(v.surum) && v.surum > 2026000000, 'surum');
    ist(/^20\d\d-\d\d-\d\d$/.test(v.tarih), 'tarih');
    const gruplar = { ortak: v.ortakKonular }, id = new Set(), soru = new Set();
    ist(v.meslekler.length >= 3, 'meslek sayısı');
    for (const m of v.meslekler) { ist(metin(m.id) && metin(m.ad) && metin(m.kod) && metin(m.bilgi), 'meslek ' + m.id); gruplar[m.id] = m.konular; }
    ist(v.sorular.length >= 250, 'soru sayısı');
    for (const s of v.sorular) {
      ist(metin(s.id, 12) && !id.has(s.id), 'tekrarlı id ' + s.id); id.add(s.id);
      const a = s.grup + s.soru; ist(metin(s.soru) && !soru.has(a), 'tekrarlı soru ' + s.id); soru.add(a);
      ist(gruplar[s.grup]?.[s.konu], 'grup/konu ' + s.id);
      ist(s.sik.length === 4 && new Set(s.sik).size === 4 && s.sik.every(x => metin(x, 160)), 'şıklar ' + s.id);
      ist(metin(s.aciklama), 'açıklama ' + s.id);
      ist(s.kaynak === undefined || metin(s.kaynak, 200), 'kaynak ' + s.id);
      ist(s.eklendi === undefined || /^20\d\d-\d\d-\d\d$/.test(s.eklendi), 'eklendi ' + s.id);
    }
    for (const [g, k] of Object.entries(gruplar)) for (const t of Object.keys(k)) ist(v.sorular.filter(s => s.grup === g && s.konu === t).length >= 8, `az soru ${g}/${t}`);
  } catch (e) { h.push('biçim: ' + e.message); }
  return h;
}
