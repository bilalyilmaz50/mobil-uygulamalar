// Veri dosyası bu denetimden geçmezse uygulama onu REDDEDER ve elindeki son geçerli veriyle çalışır.
const say = (x, a, b) => typeof x === 'number' && x >= a && x <= b;
const TARIH = /^20\d\d-\d\d-\d\d$/;
/** Hata listesi döner; boşsa veri geçerlidir. */
export function dogrula(v) {
  const h = [], ist = (k, m) => { if (!k) h.push(m); };
  try {
    ist(Number.isInteger(v.surum) && v.surum > 2026000000, 'surum');
    ist(TARIH.test(v.tarih), 'tarih');
    const yillar = Object.keys(v.yillar);
    ist(yillar.length >= 1 && yillar.every(y => /^20\d\d$/.test(y)), 'yillar');
    for (const y of yillar) {
      const p = v.yillar[y], d = p.dilimler;
      ist(['kesin', 'tahmini'].includes(p.durum) && typeof p.not === 'string', y + ' durum');
      ist(p.durum === 'kesin' || p.not.length > 10, y + ' tahmini veride not zorunlu');
      ist(say(p.asgariBrut, 20000, 1e6), y + ' asgariBrut'); ist(say(p.sgkTavanKat, 5, 15), y + ' sgkTavanKat');
      ist(d.length >= 3 && d.at(-1)[0] === null, y + ' son dilim sınırsız olmalı');
      d.forEach(([u, o], i) => { ist(say(o, .1, .6) && (!i || o > d[i - 1][1]), `${y} dilim ${i} oran`); if (i < d.length - 1) ist(say(u, 5e4, 1e9) && (!i || u > d[i - 1][0]), `${y} dilim ${i} sınır`); });
    }
    const o = v.oran;
    ist(say(o.sgkIsci, .1, .2) && say(o.issizlikIsci, 0, .05) && say(o.sgkIsveren, .15, .3) && say(o.issizlikIsveren, 0, .05) && say(o.damga, .001, .02), 'oran');
    ist(v.kidemTavan.length >= 8, 'kidemTavan sayısı');
    v.kidemTavan.forEach(([t, x], i) => ist(TARIH.test(t) && say(x, 1e4, 1e7) && (!i || (t > v.kidemTavan[i - 1][0] && x > v.kidemTavan[i - 1][1] && x < v.kidemTavan[i - 1][1] * 2)), 'kidemTavan ' + t));
    ist(TARIH.test(v.kidemTavanSon) && v.kidemTavanSon > v.kidemTavan.at(-1)[0], 'kidemTavanSon');
    for (const k of ['ihtiyac', 'tasit', 'konut', 'ticari']) { const c = v.krediVergi[k]; ist(typeof c.ad === 'string' && say(c.kkdf, 0, .5) && say(c.bsmv, 0, .5), 'krediVergi ' + k); }
    ist(v.kdv.length && v.kdv.length < 6 && v.kdv.every(x => say(x, 0, 50)), 'kdv');
  } catch (e) { h.push('biçim: ' + e.message); }
  return h;
}
