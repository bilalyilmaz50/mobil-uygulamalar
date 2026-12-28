// Kullanım: node araclar/denetle.mjs [karşılaştırılacak-git-ref]
// Veri dosyaları yayına çıkmadan önce bu denetimden geçmek ZORUNDADIR.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dogrula as hesap } from '../gunluk-hesap/src/dogrula.js';
import { dogrula as soru } from '../myk-deneme/src/dogrula.js';
import { dogrula as cdl } from '../cdl-prep/src/dogrula.js';
import { dogrula as epa } from '../epa-prep/src/dogrula.js';
const oku = f => JSON.parse(readFileSync(new URL('../veri/' + f, import.meta.url)));
const eski = (ref, f) => { try { return JSON.parse(execFileSync('git', ['show', `${ref}:veri/${f}`], { encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] })); } catch { return null; } };
const h = oku('hesap.json'), c = oku('cdl.json'), sr = oku('sorular.json'), ep = oku('epa.json'), hata = [...hesap(h).map(x => 'hesap: ' + x), ...soru(sr).map(x => 'sorular: ' + x), ...cdl(c).map(x => 'cdl: ' + x), ...epa(ep).map(x => 'epa: ' + x)];
const ref = process.argv[2];
if (ref) {
  const eh = eski(ref, 'hesap.json');
  const fark = (a, b) => JSON.stringify(a) !== JSON.stringify(b);
  if (eh && fark(eh, h)) {
    if (!(h.surum > eh.surum)) hata.push('hesap: surum artmalı');
    for (const [y, p] of Object.entries(eh.yillar)) {
      const n = h.yillar[y]; if (!n) { hata.push(`hesap: ${y} yılı silinmiş`); continue; }
      if (p.durum === 'kesin' && fark({ ...p, not: '' }, { ...n, not: '' })) console.warn(`DİKKAT: kesin olan ${y} rakamları değişti`);
      if (p.durum === 'kesin' && n.durum !== 'kesin') hata.push(`hesap: ${y} kesinden tahminiye dönemez`);
      if (n.asgariBrut < p.asgariBrut * .97) hata.push(`hesap: ${y} asgari ücret düşmüş`);
    }
    for (const [t, x] of eh.kidemTavan) if (!h.kidemTavan.some(([a, b]) => a === t && b === x)) hata.push(`hesap: geçmiş kıdem tavanı değişmiş ${t}`);
    for (const k of Object.keys(eh.oran)) if (Math.abs(h.oran[k] / eh.oran[k] - 1) > .5) hata.push(`hesap: ${k} oranı %50'den fazla değişmiş`);
  }
  for (const [ad, s] of [['sorular', sr], ['cdl', c], ['epa', ep]]) {
    const es = eski(ref, ad + '.json'); if (!es || !fark(es, s)) continue;
    if (!(s.surum > es.surum)) hata.push(ad + ': surum artmalı');
    const TOPLU = process.env.TOPLU === '1'; // yalnız elle yapılan büyük düzenlemeler için
    const n = new Map(s.sorular.map(q => [q.id, q])), e = new Map(es.sorular.map(q => [q.id, q]));
    const sil = es.sorular.filter(q => !n.has(q.id)).length, deg = es.sorular.filter(q => n.has(q.id) && fark(q, n.get(q.id))).length, yeni = s.sorular.filter(q => !e.has(q.id));
    if (es.pt && !TOPLU && fark(es.pt, s.pt)) hata.push(ad + ': basınç tablosu günlük görevde değişmez');
    if (sil > 10) hata.push(`${ad}: tek seferde ${sil} soru silinmiş (en çok 10)`);
    if (!TOPLU && deg > 30) hata.push(`${ad}: tek seferde ${deg} soru değişmiş (en çok 30)`);
    if (!TOPLU && yeni.length > 10) hata.push(`${ad}: tek seferde ${yeni.length} soru eklenmiş (en çok 10)`);
    const sade = x => x.toLocaleLowerCase('tr').replace(/[^a-zçğıöşü0-9 ]/g, '').replace(/ +/g, ' ').trim();
    const sozcuk = x => new Set(sade(x).split(' ').filter(w => w.length > 3));
    for (const q of yeni) {
      if (q.eklendi !== s.tarih) hata.push(`${q.id}: eklendi, dosya tarihiyle aynı olmalı`);
      if (!TOPLU && !(q.kaynak?.length > 10)) hata.push(`${q.id}: kaynak zorunlu`);
      const [d, ...y] = q.sik.map(sade);
      if (d.length > Math.max(...y.map(x => x.length)) + (TOPLU ? 40 : 10)) hata.push(`${q.id}: doğru şık belirgin biçimde en uzun`);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (i !== j && q.sik[i].length > 12 && sade(q.sik[j]).includes(sade(q.sik[i]))) hata.push(`${q.id}: birbirini içeren şıklar`);
      if (q.sik.some(x => /hepsi|hiçbiri|all of (the|these)|none of/i.test(x))) hata.push(`${q.id}: "hepsi/hiçbiri" şıkkı kullanılmaz (şıklar karışık gösterilir)`);
      const a = sozcuk(q.soru);
      for (const o of s.sorular) if (o.id !== q.id && o.grup === q.grup) { const b = sozcuk(o.soru), ort = [...a].filter(w => b.has(w)).length; if (ort >= 3 && ort / Math.min(a.size, b.size) >= .8 && sade(o.sik[0]) === d) hata.push(`${q.id}: ${o.id} ile aynı soru`); }
    }
    if (s.sorular.length > 3000) hata.push(ad + ': 3000 sınırı aşıldı');
  }
}
if (hata.length) { console.error('HATALI\n- ' + hata.join('\n- ')); process.exit(1); }
console.log(`UYGUN: hesap ${h.surum}, sorular ${sr.surum} (${sr.sorular.length} soru), cdl ${c.surum} (${c.sorular.length} soru), epa ${ep.surum} (${ep.sorular.length} soru)`);
