import gomulu from '../../veri/hesap.json' with { type: 'json' };
let YILLAR, ORAN, KIDEM_TAVAN, KIDEM_TAVAN_SON, KREDI_VERGI;
/** Mevzuat rakamlarını değiştirir (açılışta ve yeni veri indiğinde). */
export function veriKur(v) {
  YILLAR = Object.fromEntries(Object.entries(v.yillar).map(([y, p]) => [y, { ...p, dilimler: p.dilimler.map(([u, o]) => [u ?? Infinity, o]) }]));
  ORAN = v.oran; KIDEM_TAVAN = v.kidemTavan; KIDEM_TAVAN_SON = v.kidemTavanSon; KREDI_VERGI = v.krediVergi;
}
export { gomulu };
veriKur(gomulu);
export const r2 = x => Math.round((x + Number.EPSILON) * 100) / 100;

export function kumulatifVergi(matrah, dilimler) {
  let v = 0, alt = 0;
  for (const [ust, oran] of dilimler) {
    if (matrah <= alt) break;
    v += (Math.min(matrah, ust) - alt) * oran;
    alt = ust;
  }
  return v;
}

/** 12 aylık brütten nete bordro. brutler: 12 elemanlı dizi. */
export function bordro(brutler, yil) {
  const p = YILLAR[yil], tavan = p.asgariBrut * p.sgkTavanKat;
  const prim = ORAN.sgkIsci + ORAN.issizlikIsci;
  let kum = 0, kumAsg = 0;
  const asgMatrah = p.asgariBrut * (1 - prim);
  return brutler.map((brut, i) => {
    const pek = Math.min(brut, tavan);
    const sgk = r2(pek * ORAN.sgkIsci), issizlik = r2(pek * ORAN.issizlikIsci);
    const matrah = brut - sgk - issizlik;
    const vergiHam = kumulatifVergi(kum + matrah, p.dilimler) - kumulatifVergi(kum, p.dilimler);
    const istisna = kumulatifVergi(kumAsg + asgMatrah, p.dilimler) - kumulatifVergi(kumAsg, p.dilimler);
    kum += matrah; kumAsg += asgMatrah;
    const vergi = r2(Math.max(0, vergiHam - istisna));
    const damga = r2(Math.max(0, (brut - p.asgariBrut) * ORAN.damga));
    const net = r2(brut - sgk - issizlik - vergi - damga);
    const isveren = r2(brut + pek * (ORAN.sgkIsveren + ORAN.issizlikIsveren));
    const dilim = p.dilimler.find(d => kum <= d[0])[1];
    return { ay: i, brut: r2(brut), sgk, issizlik, vergi, damga, net, isveren, dilim };
  });
}

/** Her ay aynı neti verecek brütleri bulur. */
export function nettenBrute(net, yil) {
  const brutler = [];
  for (let ay = 0; ay < 12; ay++) {
    let lo = net, hi = net * 2.5 + 1000;
    for (let k = 0; k < 60; k++) {
      const mid = (lo + hi) / 2;
      bordro([...brutler, mid], yil)[ay].net < net ? lo = mid : hi = mid;
    }
    brutler.push(r2(hi));
  }
  return bordro(brutler, yil);
}

const gun = s => { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };
const sonGun = (y, m) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
const ekle = (d, ay) => {
  const y = d.getUTCFullYear() + Math.floor((d.getUTCMonth() + ay) / 12), m = (d.getUTCMonth() + ay) % 12;
  return new Date(Date.UTC(y, m, Math.min(d.getUTCDate(), sonGun(y, m))));
};
/** Giriş ve çıkış günü dâhil çalışma süresi. */
export function sure(giris, cikis) {
  const a = gun(giris), b = new Date(+gun(cikis) + 864e5);
  if (!(b > a)) return null;
  let ay = 0;
  while (ekle(a, ay + 1) <= b) ay++;
  return { yil: Math.floor(ay / 12), ay: ay % 12, gun: Math.round((b - ekle(a, ay)) / 864e5), toplamAy: ay, toplamGun: Math.round((b - a) / 864e5) };
}
export function kidemTavani(cikis) {
  const t = KIDEM_TAVAN.filter(([b]) => b <= cikis).pop();
  return t && { tavan: t[1], guncel: cikis <= KIDEM_TAVAN_SON };
}
/** İş K. 17: 6 aydan az 2, 1,5 yıldan az 4, 3 yıldan az 6, fazlası 8 hafta. */
export const ihbarHafta = s => s.toplamAy < 6 ? 2 : s.toplamAy < 18 ? 4 : (s.toplamAy < 36 || (s.toplamAy === 36 && s.gun === 0)) ? 6 : 8;

export function kidemIhbar({ giris, cikis, brut, yanHak = 0, yillikEk = 0, vergiOrani = .15 }) {
  const s = sure(giris, cikis), t = kidemTavani(cikis);
  if (!s || !t) return null;
  const giydirilmis = brut + yanHak + yillikEk / 12;
  const esas = Math.min(giydirilmis, t.tavan);
  const hak = s.yil >= 1;
  const kidemBrut = hak ? r2(esas * (s.yil + s.ay / 12 + s.gun / 365)) : 0;
  const kidemDamga = r2(kidemBrut * ORAN.damga);
  const hafta = ihbarHafta(s);
  const ihbarBrut = r2(giydirilmis / 30 * hafta * 7);
  const ihbarVergi = r2(ihbarBrut * vergiOrani), ihbarDamga = r2(ihbarBrut * ORAN.damga);
  return {
    sure: s, hak, giydirilmis: r2(giydirilmis), tavan: t.tavan, tavanGuncel: t.guncel, tavanAsildi: giydirilmis > t.tavan,
    kidemBrut, kidemDamga, kidemNet: r2(kidemBrut - kidemDamga),
    hafta, ihbarBrut, ihbarVergi, ihbarDamga, ihbarNet: r2(ihbarBrut - ihbarVergi - ihbarDamga),
  };
}

export function kdv(tutar, oran, dahil) {
  const haric = dahil ? tutar / (1 + oran / 100) : tutar;
  const h = r2(haric), k = dahil ? r2(tutar - h) : r2(haric * oran / 100);
  return { haric: h, kdv: k, dahil: r2(h + k) };
}

export function kredi({ tutar, faiz, vade, tur }) {
  const v = KREDI_VERGI[tur], i = faiz / 100, ie = i * (1 + v.kkdf + v.bsmv);
  const taksit = r2(ie ? tutar * ie / (1 - (1 + ie) ** -vade) : tutar / vade);
  let kalan = tutar; const plan = [];
  let tf = 0, tv = 0, toplam = 0;
  for (let n = 1; n <= vade; n++) {
    const f = r2(kalan * i), vergi = r2(f * v.kkdf) + r2(f * v.bsmv);
    let ana = r2(taksit - f - vergi), od = taksit;
    if (n === vade) { ana = kalan; od = r2(ana + f + vergi); }
    kalan = r2(kalan - ana); tf += f; tv += vergi; toplam += od;
    plan.push({ n, taksit: od, ana, faiz: f, vergi: r2(vergi), kalan });
  }
  return { taksit, toplam: r2(toplam), faiz: r2(tf), vergi: r2(tv), plan };
}

/** "45.000,50", "45000,5", "45000.50" -> sayı. Geçersizse NaN. */
export function sayi(s) {
  s = String(s).trim().replace(/[\s₺%]/g, '');
  if (!s) return NaN;
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  return /^\d*\.?\d+$|^\d+\.$/.test(s) ? Number(s) : NaN;
}
