// Kullanım: node araclar/denetle.mjs [karşılaştırılacak-git-ref]
// Veri dosyaları yayına çıkmadan önce bu denetimden geçmek ZORUNDADIR.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dogrula as hesap } from '../gunluk-hesap/src/dogrula.js';
import { dogrula as soru } from '../myk-deneme/src/dogrula.js';
const oku = f => JSON.parse(readFileSync(new URL('../veri/' + f, import.meta.url)));
const eski = (ref, f) => { try { return JSON.parse(execFileSync('git', ['show', `${ref}:veri/${f}`], { encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] })); } catch { return null; } };
const h = oku('hesap.json'), s = oku('sorular.json'), hata = [...hesap(h).map(x => 'hesap: ' + x), ...soru(s).map(x => 'sorular: ' + x)];
const ref = process.argv[2];
if (ref) {
  const eh = eski(ref, 'hesap.json'), es = eski(ref, 'sorular.json');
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
  if (es && fark(es, s)) {
    if (!(s.surum > es.surum)) hata.push('sorular: surum artmalı');
    const n = new Map(s.sorular.map(q => [q.id, q])), sil = es.sorular.filter(q => !n.has(q.id)).length, deg = es.sorular.filter(q => n.has(q.id) && fark(q, n.get(q.id))).length;
    if (sil > 10) hata.push(`sorular: tek seferde ${sil} soru silinmiş (en çok 10)`);
    if (deg > 30) hata.push(`sorular: tek seferde ${deg} soru değişmiş (en çok 30)`);
  }
}
if (hata.length) { console.error('HATALI\n- ' + hata.join('\n- ')); process.exit(1); }
console.log(`UYGUN: hesap ${h.surum}, sorular ${s.surum} (${s.sorular.length} soru)`);
