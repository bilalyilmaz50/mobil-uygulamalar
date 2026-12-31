import B from './bolumler.json' with { type: 'json' };
import * as M from './motor.js';
import { DIL } from './dil.js';
import { ADIMLAR } from './egitim.js';
import * as R from './reklam.js';
import * as U from './uyelik.js';
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { Share } from '@capacitor/share';
const AD = 'Fenora', yardim = document.getElementById('yardim');
const $ = document.getElementById('oyun'), RENK = ['#2fb5a8', '#f0846b', '#e9b949', '#9b7bd8', '#7fb241', '#4f9fe8', '#e06ba6', '#d9cba3', '#8fa3b5'], GECE = [11, 26, 48];
const kar = (h, o) => 'rgb(' + [1, 3, 5].map((i, j) => Math.round(parseInt(h.slice(i, i + 2), 16) * o + GECE[j] * (1 - o))).join() + ')';
let K = { dil: (navigator.language || '').startsWith('tr') ? 'tr' : 'en', oto: true, acik: 1, gunler: {}, kayit: {}, sure: {}, gordu: false, ip: 5, ipgun: null };
try { K = { ...K, ...JSON.parse(localStorage.getItem('fener') || '{}') }; } catch { /* yok */ }
const sakla = () => { try { localStorage.setItem('fener', JSON.stringify(K)); } catch { /* yok */ } };
let D = DIL[K.dil], O = null, sayac = 0;
const gunNo = (d = new Date()) => Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2027, 0, 1)) / 864e5);
const tarih = n => new Date(Date.UTC(2027, 0, 1) + n * 864e5).toLocaleDateString(K.dil === 'tr' ? 'tr-TR' : 'en-US', { day: 'numeric', month: 'long', timeZone: 'UTC' });
const seri = () => { let g = gunNo(), s = 0; if (!K.gunler[g]) g--; while (K.gunler[g]) { s++; g--; } return s; };
const sa = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const FENER = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M15 15h10l3 20H12z" fill="#fff"/><path d="M14.4 20h11.2l.8 5H13.7zM12.9 30h14.3l.7 5H12.2z" fill="#d8343f"/><rect x="13" y="12.5" width="14" height="3" rx="1" fill="#14243c"/><rect x="16" y="6.500" width="8" height="6" fill="#ffe27a"/><path d="M14.500 7L20 2.500 25.500 7z" fill="#d8343f"/></svg>';
const manzara = `<svg class="manzara" viewBox="0 0 400 210" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="isik" x1="0" x2="1"><stop offset="0" stop-color="#ffe27a" stop-opacity=".85"/><stop offset="1" stop-color="#ffe27a" stop-opacity="0"/></linearGradient></defs>${[[40, 118], [96, 136], [150, 108], [345, 92], [372, 26], [205, 128], [322, 36]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.500" fill="#cfe0f5"/>`).join('')}<g class="huzme"><path d="M282 74L520 24V124z" fill="url(#isik)"/></g><path d="M0 172q25-9 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0V210H0z" fill="#123a5e"/><path d="M236 176q46-34 96 0l14 34H222z" fill="#26394f"/><path d="M272 84h20l8 84h-36z" fill="#fff"/><path d="M270.500 100h23l2 20h-27zM267 138h30l2 20h-34z" fill="#d8343f"/><rect x="268" y="79" width="28" height="6" rx="2" fill="#0b1a30"/><rect x="274" y="66" width="16" height="13" fill="#ffe27a"/><path d="M271 67l11-10 11 10z" fill="#d8343f"/><path d="M0 188q25-8 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0V210H0z" fill="#0f2f4e"/></svg>`;

/** Her gün en az 3 ipucu. */
const ipGun = () => { const g = gunNo(); if (K.ipgun !== g) { K.ipgun = g; K.ip = Math.max(K.ip, 3); sakla(); } };
function ana() {
  ipGun();
  clearInterval(sayac); O = null; const g = gunNo(), c = K.gunler[g], s = seri(), son = K.acik > B.yol.length;
  $.innerHTML = `<header class="kapak">${manzara}<div><h1>${AD}</h1><p>${D.alt}</p></div></header><main>
<section class="gunluk"><div><h2>${D.gun}</h2><p>${tarih(g)}${s ? `, ${D.seri(s)}` : ''}</p>${c ? `<p>${D.cozuldu}: ${sa(c)}. ${D.yarin}</p>` : ''}</div><button class="ana" data-is="gun">${c ? D.paylas : K.kayit['g' + g] ? D.devam : D.oyna}</button></section>
<section><h2>${D.yol}</h2>${son ? `<p>${D.son}</p>` : `<button class="ana sari" data-is="bol" data-n="${K.acik}">${D.bolum(K.acik)}</button>`}<div class="izgara" role="group" aria-label="${D.tumu}">${B.yol.map((_, i) => `<button data-is="bol" data-n="${i + 1}" class="${i + 1 < K.acik ? 'bitik' : i + 1 === K.acik ? 'simdi' : ''}" ${i + 1 > K.acik ? 'disabled' : ''} aria-label="${D.bolum(i + 1)}">${i + 1}</button>`).join('')}</div></section>
<section class="alt"><button data-is="egitim">${D.egitim}</button><button data-is="nasil">${D.nasil}</button><button data-is="dil">${D.dilad}</button>${U.satilik() && !U.var_() ? `<button data-is="kaldir">${D.rk}</button>` : ''}<label><input type="checkbox" id="oto" ${K.oto ? 'checked' : ''}> ${D.ayar}</label><p><a href="https://bilalyilmaz50.github.io/mobil-uygulamalar/fenora.html" target="_blank" rel="noopener">${D.gizlilik}</a>${R.gizlilikFormuVar() && !U.var_() ? `<button class="yazi" data-is="tercih">${D.tercih}</button>` : ''}</p></section></main>`;
  document.getElementById('oto').onchange = e => { K.oto = e.target.checked; sakla(); }; scrollTo(0, 0);
}
function ac(tur, no) {
  if (tur !== 'e' && !K.gordu) { bekleyen = [tur, no]; return egitim(); }
  ipGun();
  const s = tur === 'e' ? B.egitim : tur === 'g' ? B.gunluk[((no % 366) + 366) % 366] : B.yol[no - 1], p = M.kur([...s].map(Number)), k = tur !== 'e' && K.kayit[tur + no];
  O = { tur, no, p, coz: M.mantikla(p).cozum, f: new Set(k?.f), x: new Set(k?.x), sn: k?.sn || 0, ip: k?.ip || 0, gec: [], ipucu: null, bitti: false, adim: tur === 'e' ? 0 : -1 };
  const { n, b } = p;
  $.innerHTML = `<header class="ust"><button data-is="ana">${D.geri}</button><b>${tur === 'e' ? D.egad : tur === 'g' ? tarih(no) : D.bolum(no)}</b><span id="sn"></span></header>
<main class="masa"><p id="durum" role="status"></p><div class="tahta" id="tahta" style="--n:${n}">${b.map((g, c) => { const r = Math.floor(c / n), k = c % n, f = d => d < 0 || b[d] !== g; return `<button data-c="${c}" class="h${r && f(c - n) ? ' u' : ''}${k && f(c - 1) ? ' l' : ''}"></button>`; }).join('')}</div>
<div class="arac" ${tur === 'e' ? 'hidden' : ''}><button data-is="gerial">${D.gerial}</button><button data-is="temizle">${D.temizle}</button><button data-is="ipucu" class="sari" id="ipd"></button></div><div id="panel"></div></main>`;
  bagla(); ciz(); clearInterval(sayac); sayac = setInterval(() => { if (O && !O.bitti && !document.hidden && O.tur !== 'e') { O.sn++; document.getElementById('sn').textContent = sa(O.sn); if (O.sn % 5 === 0) kaydet(); } }, 1000); scrollTo(0, 0);
}
const kaydet = () => { if (O.tur === 'e') return; K.kayit[O.tur + O.no] = { f: [...O.f], x: [...O.x], sn: O.sn, ip: O.ip }; sakla(); };
const kapali = () => { const s = new Set(); if (K.oto || O.tur === 'e') O.f.forEach(c => O.p.gor[c].forEach(d => { if (!O.f.has(d)) s.add(d); })); return s; };
function ciz() {
  const { p, f, x, ipucu: i } = O, ck = M.cakisan(p, f), kp = kapali(), t = document.getElementById('tahta'), isik = new Set([...f].filter(c => !ck.has(c)).map(c => p.b[c]));
  const ad = !i && ADIMLAR[O.adim], vur = new Set(i ? (i.birim || []).flatMap(u => u.h) : ad?.vur || []), kir = new Set(i?.sil || []), yes = i?.koy;
  [...t.children].forEach((e, c) => {
    const d = f.has(c) ? 'fener' : x.has(c) ? 'carpi' : kp.has(c) ? 'kapali' : 'bos';
    e.style.background = kar(RENK[p.b[c]], isik.has(p.b[c]) ? 1 : .74);
    if (e.dataset.d !== d) { e.dataset.d = d; e.innerHTML = d === 'fener' ? FENER : d === 'bos' ? '' : '<i></i>'; }
    e.classList.toggle('hata', ck.has(c)); e.classList.toggle('vur', vur.has(c)); e.classList.toggle('kir', kir.has(c)); e.classList.toggle('yes', yes === c); e.classList.toggle('sonuk', (!!i || !!ad?.vur) && !vur.has(c) && !kir.has(c) && yes !== c);
    e.setAttribute('aria-label', D.hucre(Math.floor(c / p.n) + 1, c % p.n + 1, p.b[c] + 1, D[d]));
  });
  document.getElementById('ipd').textContent = O.tur === 'e' || U.var_() ? D.ipucu : `${D.ipucu} (${K.ip})`; document.getElementById('sn').textContent = O.tur === 'e' ? '' : sa(O.sn); document.getElementById('durum').textContent = ck.size ? D.carpisma : D.kalan(f.size, p.n); document.getElementById('durum').className = ck.size ? 'uyari' : '';
  if (O.adim >= 0 && !i && !O.bitti) { const son = ADIMLAR.length; document.querySelector('.arac').hidden = ad.bekle !== 'ipucu'; document.getElementById('panel').innerHTML = `<div class="ipucu kilavuz" role="status"><b>${D.adimno(O.adim + 1, son)}</b><p>${D.egt[ad.ad]}</p>${ad.bekle === 'devam' ? `<div><button data-is="ilerle" class="sari">${D.ilerle}</button></div>` : ''}</div><button class="yazi" data-is="egitimGec">${D.gec}</button>`; }
  else if (!O.bitti) document.getElementById('panel').innerHTML = i ? `<div class="ipucu"><p>${i.metin}</p><div>${i.sil || i.koy !== undefined ? `<button data-is="uygula" class="sari">${D.uygula}</button>` : ''}${O.tur === 'e' ? '' : `<button data-is="kapat">${D.kapat}</button>`}</div></div>` : '';
}
const an = () => { O.gec.push([[...O.f], [...O.x]]); if (O.gec.length > 200) O.gec.shift(); };
const titre = n => { try { navigator.vibrate?.(n); } catch { /* yok */ } };
function koy(c) { O.x.delete(c); O.f.add(c); titre(12); }
/** Eğitimde yalnız istenen kareler çalışır. */
const izinli = c => { const a = ADIMLAR[O.adim]; return !a || (a.bekle === 'carpi' && a.carpi.includes(c) && !O.x.has(c)) || (a.bekle === 'fener' && a.fener === c && !O.f.has(c)) || (a.bekle === 'bitir' && !O.f.has(c)); };
const adimBitti = () => { const a = ADIMLAR[O.adim]; return !!a && ((a.bekle === 'carpi' && a.carpi.every(c => O.x.has(c))) || (a.bekle === 'fener' && O.f.has(a.fener))); };
function sonra() { O.ipucu = null; if (adimBitti()) O.adim++; ciz(); kaydet(); if (M.cozumMu(O.p, O.f)) kazan(); }
function dokun(c) { if (O.bitti || !izinli(c)) return; an(); if (O.f.has(c)) O.f.delete(c); else if (O.x.has(c)) koy(c); else if (kapali().has(c)) { O.gec.pop(); return; } else O.x.add(c); sonra(); }
function bagla() {
  const t = document.getElementById('tahta'); let bas = null, surdu = false;
  const hangi = e => { const h = document.elementFromPoint(e.clientX, e.clientY)?.closest('.h'); return h && t.contains(h) ? +h.dataset.c : null; };
  t.onpointerdown = e => { bas = hangi(e); surdu = false; };
  t.onpointermove = e => { if (bas === null || O.bitti) return; const c = hangi(e); if (c === null || (c === bas && !surdu)) return; if (!surdu) { surdu = true; an(); isaret(bas); } isaret(c); };
  const isaret = c => { if (izinli(c) && ADIMLAR[O.adim]?.bekle !== 'bitir' && ADIMLAR[O.adim]?.bekle !== 'fener' && !O.f.has(c) && !O.x.has(c) && !kapali().has(c)) { O.x.add(c); ciz(); } };
  t.onpointerup = t.onpointercancel = () => { if (surdu) { if (O.adim >= 0) sonra(); else kaydet(); setTimeout(() => { surdu = false; }, 0); } bas = null; };
  t.onclick = e => { const h = e.target.closest('.h'); if (h && !surdu) dokun(+h.dataset.c); };
  t.onkeydown = e => { const y = { ArrowUp: -O.p.n, ArrowDown: O.p.n, ArrowLeft: -1, ArrowRight: 1 }[e.key], h = e.target.closest('.h'); if (y && h) { e.preventDefault(); t.children[+h.dataset.c + y]?.focus(); } };
}
async function ipucu() {
  if (O.bitti || O.ipucu) return; if (O.tur !== 'e' && !U.var_()) { if (K.ip < 1) return ipucuBitti(); K.ip--; sakla(); } const { p, f, x, coz } = O, yf = [...f].find(c => !coz.includes(c)), yc = [...x].find(c => coz.includes(c)), ad = u => D[{ bolge: 'bol', satir: 'satir', sutun: 'sutun' }[u.t]]; O.ip++;
  if (yf !== undefined) O.ipucu = { metin: D.yf, koy: undefined, birim: [{ h: [yf] }] };
  else if (yc !== undefined) O.ipucu = { metin: D.yc, birim: [{ h: [yc] }] };
  else { const k = new Set(x); f.forEach(c => p.gor[c].forEach(d => k.add(d))); const a = M.adim(p, f, k); O.ipucu = { ...a, metin: a.tur === 'tek' ? D.tek(ad(a.birim[0])) : a.tur === 'gorur' ? D.gorur(ad(a.birim[0])) : D.grup(a.birim.length) }; }
  ciz(); document.getElementById('panel').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
function kazan() {
  O.bitti = true; clearInterval(sayac); titre([20, 40, 60]); const isiklar = () => { const t = document.getElementById('tahta'); t.classList.add('kazandi'); [...O.f].sort((a, b) => a - b).forEach((c, i) => t.children[c].style.setProperty('--g', i * 90 + 'ms')); document.querySelector('.arac').hidden = true; document.getElementById('durum').textContent = ''; };
  if (O.tur === 'e') { O.adim = -1; ciz(); isiklar(); K.gordu = true; sakla(); document.getElementById('panel').innerHTML = `<div class="sonuc"><h2>${D.ogrendin}</h2><button class="ana sari" data-is="egitimSon">${bekleyen && bekleyen[0] === 'g' ? D.gun : bekleyen && bekleyen[1] === 1 ? D.basla : bekleyen ? D.bolum(bekleyen[1]) : D.ana}</button></div>`; return; }
  delete K.kayit[O.tur + O.no];
  if (O.tur === 'g') { if (!K.gunler[O.no]) K.gunler[O.no] = Math.max(1, O.sn); } else { K.sure[O.no] = Math.min(O.sn, K.sure[O.no] || 1e9); if (O.no === K.acik) K.acik++; }
  sakla(); isiklar();
  const s = O.tur === 'g' ? seri() : 0;
  document.getElementById('panel').innerHTML = `<div class="sonuc"><h2>${D.bitti}</h2><p>${D.sure} ${sa(O.sn)}, ${D.ip} ${O.ip}${s ? `, ${D.seri(s)}` : ''}</p>${O.tur === 'y' && O.no < B.yol.length ? `<button class="ana sari" data-is="sonraki" data-n="${O.no + 1}">${D.sonraki}</button>` : O.tur === 'y' ? `<p>${D.son}</p>` : ''}<div><button data-is="paylas">${D.paylas}</button><button data-is="bitir">${D.ana}</button></div></div>`;
  setTimeout(() => document.getElementById('panel')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 500);
}
function sor(html, islem) { yardim.className = 'kisa'; yardim.innerHTML = html; yardim.querySelectorAll('button').forEach(b => { b.onclick = () => islem[b.value] ? islem[b.value](b) : yardim.close(); }); if (!yardim.open) yardim.showModal(); }
const ipucuBitti = () => sor(`<h2>${D.ipyok}</h2><p>${D.ipal}</p><button class="ana sari" value="izle">${D.izle}</button>${U.satilik() ? `<button value="kaldir">${D.rk}</button>` : ''}<button value="">${D.vazgec}</button>`, { kaldir, async izle() { yardim.close(); if (await R.odullu(D)) { K.ip += 3; sakla(); if (O) ciz(); } } });
function kaldir() {
  const not = m => { yardim.querySelector('.not').textContent = m; }, oldu = () => { R.kapat(); sor(`<h2>${D.tesekkur}</h2><button class="ana sari" value="">${D.kapat}</button>`, {}); if (O && !O.bitti) ciz(); else if (!O) ana(); };
  sor(`<h2>${D.rk}</h2><p>${D.rkm}</p><p class="not" role="status"></p><button class="ana sari" value="al">${D.al(U.satilik())}</button><button value="yukle">${D.geriyukle}</button><button value="">${D.vazgec}</button>`, { async al() { const s = await U.satinAl(); if (s === 'tamam') oldu(); else if (s === 'bekliyor') not(D.bekliyor); }, async yukle() { if (await U.geriYukle()) oldu(); else not(D.yok); } });
}
let bekleyen = null;
const egitim = () => ac('e', 0);
let basladi = false;
/** Eğitim bitmeden reklam yok. */
function reklamBasla() { if (basladi || !K.gordu || U.var_()) return; basladi = true; R.baslat(D).then(() => { if (!O) ana(); }); }
function egitimSon() { K.gordu = true; sakla(); reklamBasla(); const b = bekleyen; bekleyen = null; if (b) ac(...b); else ana(); }
async function paylas(b) {
  const g = gunNo(), o = O ? { a: O.tur === 'g' ? tarih(O.no) : D.bolum(O.no), s: O.sn } : { a: tarih(g), s: K.gunler[g] }, m = `${AD}, ${o.a}\n🗼 ${sa(o.s)}${seri() ? `\n🔥 ${D.seri(seri())}` : ''}`;
  if (Capacitor.isNativePlatform()) { Share.share({ text: m }).catch(() => {}); return; }
  try { if (navigator.share) { await navigator.share({ text: m }); return; } } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(m); const e = b.textContent; b.textContent = D.kopya; setTimeout(() => { b.textContent = e; }, 1500); } catch { /* izin yok */ }
}
const mini = (renk, fen, kot = []) => `<svg viewBox="0 0 89 89" aria-hidden="true">${renk.map((r, i) => `<rect x="${i % 3 * 30}" y="${Math.floor(i / 3) * 30}" width="29" height="29" rx="3" fill="${RENK[r]}"/>`).join('')}${fen.map(c => `<g transform="translate(${c % 3 * 30} ${Math.floor(c / 3) * 30}) scale(.74)">${FENER.replace(/<\/?svg[^>]*>/g, '')}</g>`).join('')}${kot.map(c => `<path d="M${c % 3 * 30 + 8} ${Math.floor(c / 3) * 30 + 8}l13 13m0-13l-13 13" stroke="#0b1a30" stroke-width="4" stroke-linecap="round"/>`).join('')}</svg>`;
const RESIM = { sira: () => mini([5, 5, 5, 5, 5, 5, 5, 5, 5], [4], [1, 3, 5, 7]), bolge: () => mini([0, 0, 1, 0, 1, 1, 0, 1, 1], [3], [0, 1, 6]), capraz: () => mini([2, 2, 2, 2, 2, 2, 2, 2, 2], [4], [0, 2, 6, 8]), kucuk: () => mini([3, 3, 3, 3, 1, 3, 3, 3, 3], [4]), satirda: () => mini([4, 4, 6, 6, 6, 6, 6, 6, 6], [], [2]) };
function nasil() {
  yardim.className = 'uzun'; yardim.innerHTML = `<h2>${D.nasil}</h2><button class="ana sari" value="egitim">${D.egitim}</button>${D.y.map(([b, m, r]) => `<div class="kural">${r ? RESIM[r]() : ''}<div><h3>${b}</h3><p>${m}</p></div></div>`).join('')}<button class="ana" value="">${D.kapat}</button>`;
  yardim.querySelectorAll('button').forEach(b => { b.onclick = () => { yardim.close(); if (b.value) egitim(); }; }); yardim.showModal(); yardim.scrollTop = 0;
}
const IS = { ana() { O?.bitti ? IS.bitir() : ana(); }, async bitir() { if (O?.tur === 'y' && O.no > 3) await R.gecis(D); ana(); }, async sonraki(d) { if (+d.n > 4) await R.gecis(D); ac('y', +d.n); }, egitim, egitimSon, egitimGec: egitimSon, kaldir, tercih: R.gizlilikFormuAc, ilerle() { O.adim++; ciz(); }, nasil, ipucu, gun(d, b) { const g = gunNo(); if (K.gunler[g]) paylas(b); else ac('g', g); }, bol(d) { ac('y', +d.n); }, dil() { K.dil = K.dil === 'tr' ? 'en' : 'tr'; dilKur(); sakla(); ana(); },
  gerial() { const g = O.gec.pop(); if (g) { O.f = new Set(g[0]); O.x = new Set(g[1]); O.ipucu = null; ciz(); kaydet(); } }, temizle() { if (O.f.size || O.x.size) { an(); O.f.clear(); O.x.clear(); O.ipucu = null; ciz(); kaydet(); } },
  uygula() { an(); const i = O.ipucu; if (i.koy !== undefined) koy(i.koy); else i.sil.forEach(c => O.x.add(c)); if (ADIMLAR[O.adim]?.bekle === 'ipucu') O.adim++; sonra(); }, kapat() { O.ipucu = null; ciz(); }, paylas(d, b) { paylas(b); } };
$.addEventListener('click', e => { const b = e.target.closest('[data-is]'); if (b && !b.disabled) IS[b.dataset.is](b.dataset, b); });
function dilKur() { D = DIL[K.dil]; document.documentElement.lang = K.dil; document.title = AD; }
App.addListener('backButton', () => { if (yardim.open) return yardim.close(); if (document.querySelector('dialog[open]')) return; if (!O) return App.exitApp(); IS.ana(); });
App.addListener('resume', () => { U.denetle().then(p => { if (p) R.kapat(); }); if (!O) ana(); });
dilKur(); ana();
U.baslat().then(() => { if (U.var_()) R.kapat(); else reklamBasla(); if (!O) ana(); });
