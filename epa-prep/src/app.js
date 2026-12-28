import './eski.js';
import { App } from '@capacitor/app';
import gomulu from '../../veri/epa.json' with { type: 'json' };
import { yukle, yenile, KOK, esc } from './veri.js';
import * as S from './sinav.js';
import * as R from './reklam.js';
import * as U from './uyelik.js';
import { kadran } from './kadran.js';

let V = yukle(gomulu);
const ekran = document.getElementById('ekran');
const HEDEF = { u: ['Universal', ['core', 'type1', 'type2', 'type3']], 1: ['Type I', ['core', 'type1']], 2: ['Type II', ['core', 'type2']], 3: ['Type III', ['core', 'type3']] };
let K = { hedef: 'u', d: {}, gecmis: [], denemeGun: '', son: {}, oturum: null, gaz: 'R-454B', isi: 75 };
try { K = { ...K, ...JSON.parse(localStorage.getItem('kayit') || '{}') }; } catch { /* yok */ }
if (!HEDEF[K.hedef]) K.hedef = 'u';
const sakla = () => { try { localStorage.setItem('kayit', JSON.stringify(K)); } catch { /* yok */ } };
const gunOnce = n => { const d = new Date(Date.now() - n * 864e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const bugun = () => gunOnce(0);
const test = id => id === 'uni' ? { id: 'uni', ad: 'Universal' } : V.testler.find(t => t.id === id);
const havuz = (g, k) => V.sorular.filter(s => s.grup === g && (!k || s.konu === k));
const bilinen = l => l.filter(s => K.d[s.id] === 1).length;
const yanlislar = () => V.sorular.filter(s => K.d[s.id] === 0);
const cogul = (n, s) => `${n} ${s}${n === 1 ? '' : 's'}`;
const tarih = t => new Date(t + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
let gorunum = 'ana', T = null, O = null, sayac = 0;

function sor(baslik, metin, evet, hayir = 'Cancel') {
  const d = document.getElementById('onay'); d.querySelector('h2').textContent = baslik; d.querySelector('p').textContent = metin; d.querySelector('[value="1"]').textContent = evet;
  const h = d.querySelector('[value="0"]'); h.textContent = hayir; h.hidden = !hayir;
  return new Promise(b => {
    const bitir = v => { d.onclick = d.oncancel = null; d.close(); b(v); };
    d.onclick = e => { if (e.target.value) bitir(e.target.value === '1'); };
    d.oncancel = e => { e.preventDefault(); bitir(false); }; d.showModal();
  });
}
const goster = h => { ekran.innerHTML = h; scrollTo(0, 0); };
const yol = (n, t) => `<u class="yol" style="--y:${t ? n / t * 100 : 0}%"></u>`;
const ust = ad => `<header class="ust"><div class="ic"><button data-is="geri">Back to ${ad}</button></div></header>`;
const proVar = () => U.proMu() || U.satilik().length;

function ana() {
  gorunum = 'ana'; clearInterval(sayac); const gerek = HEDEF[K.hedef][1], y = yanlislar().length, tum = V.sorular.filter(s => gerek.includes(s.grup)), oran = Math.round(bilinen(tum) / tum.length * 100);
  const satir = t => { const h = havuz(t.id), b = bilinen(h), g = K.gecmis.filter(x => x.m === t.id).at(-1);
    return `<li><button data-is="test" data-t="${t.id}"><span>${esc(t.ad)}</span><i class="${g ? (g.gecti ? 'gg' : 'kk') : ''}">${g ? `Exam ${g.y}%` : `${b} of ${h.length}`}</i>${yol(b, h.length)}</button></li>`; };
  goster(`<div class="tepe"><div class="ic"><h1>Low Side</h1><p>EPA 608 exam practice, ready for 2027</p>
${kadran({ deger: oran, max: 100, adim: 20, ara: 4, esik: 70, buyuk: oran + '%', alt: 'answered right' })}
<div class="hedef" role="group" aria-label="Certification goal">${Object.entries(HEDEF).sort((a, b) => (b[0] === 'u') - (a[0] === 'u')).map(([k, [ad]]) => `<button data-is="hedef" data-h="${k}" aria-pressed="${k === K.hedef}">${ad}</button>`).join('')}</div></div></div>
<div class="ic">${K.oturum ? `<section class="kart"><h2>Exam in progress</h2><p>${esc(test(K.oturum.m)?.ad || '')}, question ${K.oturum.i + 1} of ${K.oturum.sorular.length}</p><button class="btn" data-is="devam">Continue exam</button></section>` : ''}
<section><h2>${K.hedef === 'u' ? 'All four sections' : `Core and ${HEDEF[K.hedef][0]}`}</h2><ul class="liste">${gerek.map(g => satir(test(g))).join('')}</ul></section>
<div class="ikili"><button class="kare" data-is="karisik"><b>Quick 10</b><span>Mixed questions</span></button><button class="kare a2l" data-is="yeni"><b>A2L and A3</b><span>New on the 2027 exam</span></button>
<button class="kare" data-is="pt"><b>PT gauge</b><span>Pressure for 12 refrigerants</span></button><button class="kare" data-is="sayilar"><b>Key numbers</b><span>Vacuum, leak rates, limits</span></button></div>
${K.hedef === 'u' ? `<section class="kart"><h2>Universal exam</h2><p>100 questions in ${S.DAKIKA * 4} minutes. Each section needs 18 of 25, like the real one.</p><button class="btn" data-is="universal">${U.proMu() || !proVar() ? 'Start Universal exam' : 'Unlock with Pro'}</button></section>` : ''}
${y ? `<section class="kart"><h2>${cogul(y, 'missed question')}</h2><p>Answer one correctly and it leaves this list.</p><button class="btn" data-is="yanlis">Review missed questions</button></section>` : ''}
${gerek.length < 4 ? `<section><h2>Other sections</h2><ul class="liste">${V.testler.filter(t => !gerek.includes(t.id)).map(satir).join('')}</ul></section>` : ''}
${proVar() ? `<p class="prosatir"><button data-is="pro">${U.proMu() ? 'You have Low Side Pro' : 'Low Side Pro: no ads, unlimited exams'}</button></p>` : ''}
<footer><p>Low Side is an independent study app. It is not affiliated with or endorsed by the EPA, any government agency or any certifying organization. Using it does not certify you. Questions are our own, not actual exam questions.</p>
<p>Sources: <a href="https://www.epa.gov/section608/test-topics" target="_blank" rel="noopener">epa.gov test topics</a>, <a href="https://www.ecfr.gov/current/title-40/chapter-I/subchapter-C/part-82/subpart-F" target="_blank" rel="noopener">ecfr.gov, 40 CFR Part 82 Subpart F</a></p>
<p>Questions update when you are online. Last update: ${tarih(V.tarih)}.</p>
<p><a href="https://bilalyilmaz50.github.io/mobil-uygulamalar/epa.html" target="_blank" rel="noopener">Privacy policy</a>${R.gizlilikFormuVar() && !U.proMu() ? ' <button data-is="tercih">Ad privacy choices</button>' : ''}</p></footer></div>`);
}

function testEkrani(id = T) {
  T = id; gorunum = 'test'; clearInterval(sayac); const t = test(id), g = K.gecmis.filter(x => x.m === id).slice(-5), h = havuz(id), o = Math.round(bilinen(h) / h.length * 100);
  goster(`${ust('home')}<div class="ic"><h1 class="bas">${esc(t.ad)}</h1><p>${esc(t.bilgi)}</p>
<div class="tabela"><p><b>${t.soru} questions, ${S.DAKIKA} minutes</b><br>Get ${Math.ceil(t.soru * S.GECME / 100)} right to pass.</p><button class="btn beyaz" data-is="deneme">${K.oturum?.m === id ? 'Continue exam' : 'Start practice exam'}</button>${!K.oturum && !U.proMu() && K.denemeGun === bugun() ? '<p class="kucuk">You used today\'s free exam. A short video ad unlocks another.</p>' : ''}</div>
${g.length ? `<p class="sonlar"><b>Recent exams</b> ${g.map(x => `<span class="${x.gecti ? 'gg' : 'kk'}">${x.y}%</span>`).join(' ')}</p>` : ''}
<section><h2>Practice by topic</h2><p class="kucuk">${o}% of this section answered right.</p><ul class="liste">${Object.entries(t.konular).map(([k, ad]) => { const h = havuz(id, k), b = bilinen(h); return `<li><button data-is="konu" data-k="${esc(k)}"><span>${esc(ad)}</span><i>${b} of ${h.length}</i>${yol(b, h.length)}</button></li>`; }).join('')}</ul></section>
<p class="kucuk">The time limit is set by your testing organization and may differ.</p></div>`);
}
function sayilar() {
  gorunum = 'sayilar';
  goster(`${ust('home')}<div class="ic"><h1 class="bas">Key numbers</h1>${V.sayilar.map(b => `<section><h2>${esc(b.baslik)}</h2><dl>${b.satir.map(([a, c]) => `<div><dt>${esc(a)}</dt><dd>${esc(c)}</dd></div>`).join('')}</dl></section>`).join('')}</div>`);
}
function pt() {
  gorunum = 'pt'; const l = V.pt.gaz; if (!l.some(g => g.ad === K.gaz)) K.gaz = l[0].ad;
  goster(`${ust('home')}<div class="ic"><h1 class="bas">PT gauge</h1><p>Pick a refrigerant and set the temperature to see its saturation pressure.</p>
<div class="gazlar" role="group" aria-label="Refrigerant">${l.map(g => `<button data-is="gaz" data-g="${esc(g.ad)}" aria-pressed="${g.ad === K.gaz}">${esc(g.ad)}</button>`).join('')}</div>
<label class="isi" for="isi">Temperature <output id="isiyaz"></output></label><input id="isi" type="range" min="-40" max="140" step="1" value="${K.isi}">
<div id="olcu"></div>
<p class="kucuk">Calculated saturation data at sea level, for study. On the job, use the manufacturer's chart.</p></div>`);
  document.getElementById('isi').oninput = e => { K.isi = +e.target.value; olc(); }; document.getElementById('isi').onchange = sakla; olc();
}
function olc() {
  const g = V.pt.gaz.find(x => x.ad === K.gaz), b = S.basinc(V.pt, g, K.isi), en = g.b[g.b.length - 1], max = [30, 60, 150, 250, 400, 600].find(x => x >= en) || 800, yaz = S.psigYaz(b).split(' ');
  document.getElementById('olcu').innerHTML = kadran({ deger: Math.max(0, b), max, adim: max / 5, ara: 5, buyuk: yaz[0], alt: yaz.slice(1).join(' '), ozel: b < 0 ? Math.max(-1, b / 14.7) : 0 }) +
    `<dl><div><dt>Safety group</dt><dd>${esc(g.sinif)}</dd></div>${g.d ? `<div><dt>Liquid (bubble point), use for subcooling</dt><dd>${S.psigYaz(b)}</dd></div><div><dt>Vapor (dew point), use for superheat</dt><dd>${S.psigYaz(S.basinc(V.pt, g, K.isi, 'd'))}</dd></div>` : ''}</dl>`;
  document.getElementById('isiyaz').textContent = K.isi + ' °F';
}
function pro() {
  gorunum = 'pro'; const u = U.satilik(), a = u.find(x => x.id === U.AYLIK), o = u.find(x => x.id === U.OMUR);
  goster(`${ust('home')}<div class="ic"><h1 class="bas">Low Side Pro</h1><ul class="ozet"><li>No ads anywhere in the app</li><li>As many practice exams as you want, every day</li><li>The full 100-question Universal exam</li></ul>
${U.proMu() ? '<p><b>Pro is active on this phone. Thank you.</b></p>' : `${o ? `<button class="btn" data-is="al" data-u="${U.OMUR}">Pay once: ${esc(o.fiyat)}</button>` : ''}${a ? `<button class="btn ${o ? 'cizgi' : ''}" data-is="al" data-u="${U.AYLIK}">Subscribe: ${esc(a.fiyat)} a month</button>` : ''}
${a ? `<p class="kucuk">The subscription costs ${esc(a.fiyat)} every month and renews automatically until you cancel. You can cancel at any time in Google Play under Payments and subscriptions.${o ? ' The one-time payment does not renew.' : ''}</p>` : ''}`}
<p class="kucuk">All questions, topic practice, the PT gauge and one exam a day stay free.</p><div class="alt"><button class="btn cizgi" data-is="yukle">Restore purchase</button><button class="btn cizgi" data-is="yonet">Manage</button></div></div>`);
}
async function proOldu() { R.kapat(); await sor('Pro is active', 'Ads are off and all exams are unlocked. Good luck on your 608.', 'Done', ''); ana(); }

function basla(tur, baslik, sorular, m = null) {
  O = { tur, baslik, m, sorular, cevap: Array(sorular.length).fill(null), i: 0, bitis: tur === 'deneme' ? Date.now() + sorular.length / 25 * S.DAKIKA * 6e4 : 0 };
  if (tur === 'deneme') { K.oturum = O; sakla(); }
  soru();
}
const kalan = () => { const s = Math.max(0, Math.ceil((O.bitis - Date.now()) / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function soru() {
  gorunum = 'soru'; clearInterval(sayac); const s = O.sorular[O.i], c = O.cevap[O.i], sinav = O.tur === 'deneme', acik = !sinav && c !== null, son = O.i === O.sorular.length - 1;
  goster(`<header class="ust"><div class="ic"><button data-is="cik">Exit</button><b>${O.i + 1} of ${O.sorular.length}</b><span id="sure">${sinav ? kalan() : ''}</span></div>${yol(O.i + 1, O.sorular.length)}</header>
<div class="ic"><p class="kucuk konu">${esc(O.m === 'uni' ? 'Universal exam: ' + test(s.grup).ad : O.baslik)}</p><h1 class="soru">${esc(s.soru)}</h1>
<div class="sik">${s.sik.map((x, i) => { const d = acik && i === s.dogru, y = acik && i === c && !d; return `<button data-is="sik" data-i="${i}" class="${d ? 'd' : y ? 'y' : c === i ? 'sec' : ''}" ${acik ? 'disabled' : ''}><b>${'ABCD'[i]}</b><span>${esc(x)}</span>${d ? '<em>Correct</em>' : y ? '<em>Wrong</em>' : ''}</button>`; }).join('')}</div>
${acik ? `<div class="acik" role="status">${esc(s.aciklama)}<small>Source: ${esc(s.kaynak)}. <a href="mailto:bilal@linkosgb.com.tr?subject=${encodeURIComponent('Low Side question ' + s.id)}">Report a problem</a></small></div>` : ''}
<div class="alt ${sinav ? '' : 'tek'}">${sinav ? `<button class="btn cizgi" data-is="onceki" ${O.i ? '' : 'disabled style="visibility:hidden"'}>Previous</button>` : ''}
${sinav || acik ? `<button class="btn" data-is="${son ? 'bitir' : 'sonraki'}">${son ? 'Finish' : 'Next'}</button>` : ''}</div></div>`);
  if (sinav) sayac = setInterval(() => { const e = document.getElementById('sure'); if (e) e.textContent = kalan(); if (Date.now() >= O.bitis) sonuc(); }, 500);
}
function sonuc() {
  gorunum = 'sonuc'; clearInterval(sayac); const p = S.puanla(O), sinav = O.tur === 'deneme', uni = O.m === 'uni';
  if (sinav) {
    O.sorular.forEach((s, i) => { K.d[s.id] = O.cevap[i] === s.dogru ? 1 : 0; });
    const ek = uni ? [{ t: bugun(), m: 'uni', y: p.yuzde, gecti: p.gecti }] : [];
    for (const [g, b] of Object.entries(p.bolum)) ek.push({ t: bugun(), m: g, y: Math.floor(b.dogru / b.toplam * 100), gecti: b.gecti });
    K.gecmis = [...K.gecmis, ...ek].slice(-80); K.oturum = null; sakla();
  }
  const kotu = O.sorular.map((s, i) => [s, O.cevap[i]]).filter(([s, c]) => c !== s.dogru);
  goster(`<div class="sonuc ${!sinav || p.gecti ? '' : 'az'}"><div class="ic">${kadran({ deger: p.yuzde, max: 100, adim: 20, ara: 4, esik: 70, buyuk: p.yuzde + '%', alt: `${p.dogru} of ${p.toplam}` })}<h1>${sinav ? (p.gecti ? 'You passed' : 'Not yet. Keep practicing.') : 'Practice done'}</h1>${sinav && !uni ? `<p>${p.bolum[O.m].gerek} correct needed to pass</p>` : ''}</div></div>
<div class="ic">${uni ? `<dl>${Object.entries(p.bolum).map(([g, b]) => `<div><dt>${esc(test(g).ad)}</dt><dd class="${b.gecti ? 'gg' : 'kk'}">${b.dogru} of ${b.toplam}, ${b.gecti ? 'passed' : 'not passed'}</dd></div>`).join('')}</dl><p class="kucuk">Each section needs ${p.bolum.core.gerek} correct.</p>` : ''}
<div class="alt ${kotu.length ? '' : 'tek'}"><button class="btn cizgi" data-is="bitti">Done</button>${kotu.length ? '<button class="btn" data-is="yanlis">Practice missed</button>' : ''}</div>
${kotu.length ? `<section><h2>Go over these</h2>${kotu.map(([s, c]) => `<div class="ince"><p><b>${esc(s.soru)}</b></p><p class="yy">${c === null ? 'You left this blank' : `Your answer: ${esc(s.sik[c])}`}</p><p class="dy">Correct: ${esc(s.sik[s.dogru])}</p><p class="kucuk">${esc(s.aciklama)}</p></div>`).join('')}</section>` : ''}</div>`);
}
const don = () => O?.m && O.m !== 'uni' && test(O.m) ? testEkrani(O.m) : ana();
async function cik() {
  if (O.tur === 'deneme' && !await sor('Leave the exam?', 'Your answers are saved, but the clock keeps running.', 'Leave')) return;
  if (gorunum === 'soru') don();
}
const devam = () => { O = K.oturum; return Date.now() >= O.bitis ? sonuc() : soru(); };
async function sinavAc(m) {
  if (K.oturum?.m === m) return devam();
  if (K.oturum && !await sor('Start a new exam?', `Your unfinished ${test(K.oturum.m)?.ad || ''} exam will be closed.`, 'Start new')) return;
  if (!U.proMu() && K.denemeGun === bugun()) {
    if (!await sor('Unlock another exam', 'Your first exam each day is free. Watch a short video ad to take another one. Topic practice is always free.', 'Watch ad')) return;
    if (!await R.odullu()) return;
  }
  K.denemeGun = bugun(); const l = [];
  for (const t of m === 'uni' ? V.testler : [test(m)]) { const x = S.deneme(V.sorular, t, K.son[t.id]); K.son[t.id] = x.map(s => s.id); l.push(...x); }
  basla('deneme', test(m).ad + ' exam', l, m);
}
const IS = {
  hedef(d) { K.hedef = d.h; sakla(); ana(); }, test(d) { testEkrani(d.t); }, sayilar, pt, pro, devam, geri: ana,
  gaz(d) { K.gaz = d.g; sakla(); document.querySelectorAll('.gazlar button').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === d.g)); olc(); },
  deneme: () => sinavAc(T), universal: () => U.proMu() || !proVar() ? sinavAc('uni') : pro(),
  konu(d) { basla('konu', test(T).konular[d.k], S.calis(havuz(T, d.k), K.d, gunOnce(14)), T); },
  karisik() { basla('konu', 'Quick 10', S.calis(V.sorular.filter(s => HEDEF[K.hedef][1].includes(s.grup)), K.d, gunOnce(14))); },
  yeni() { basla('konu', 'A2L and A3 refrigerants', S.calis(V.sorular.filter(s => s.konu === 'a2l' || /R-600a|R-454B|R-32\b|R-290|flammable/.test(s.soru)), K.d, gunOnce(14))); },
  yanlis() { const l = yanlislar(); if (l.length) basla('konu', 'Missed questions', S.karistir(l).slice(0, 20).map(s => S.hazirla(s))); else ana(); },
  sik(d) {
    const s = O.sorular[O.i]; O.cevap[O.i] = +d.i;
    if (O.tur !== 'deneme') K.d[s.id] = +d.i === s.dogru ? 1 : 0;
    sakla(); const y = scrollY; soru(); scrollTo(0, y);
    if (O.tur !== 'deneme') document.querySelector('.alt').scrollIntoView({ block: 'end', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  },
  onceki() { O.i--; sakla(); soru(); }, sonraki() { O.i++; sakla(); soru(); },
  async bitir() {
    const b = O.cevap.filter(c => c === null).length;
    if (b && !await sor('Finish the exam?', `You left ${cogul(b, 'question')} blank.`, 'Finish')) return;
    if (gorunum === 'soru') sonuc();
  },
  async bitti() { await R.gecis(); don(); }, cik, tercih: R.gizlilikFormuAc,
  async al(d) { const s = await U.satinAl(d.u); if (s === 'tamam') return proOldu(); if (s === 'bekliyor') sor('Payment pending', 'Google Play is still processing your payment. Pro turns on when it is complete.', 'OK', ''); },
  async yukle() { if (await U.geriYukle()) return proOldu(); sor('No purchase found', 'We found no active Pro purchase on this Google account.', 'OK', ''); }, yonet: U.yonet,
};
ekran.addEventListener('click', e => { const b = e.target.closest('[data-is]'); if (b && !b.disabled) IS[b.dataset.is](b.dataset); });
App.addListener('backButton', () => { const d = document.querySelector('dialog[open]'); if (d) return d.dispatchEvent(new Event('cancel', { cancelable: true })); gorunum === 'ana' ? App.exitApp() : gorunum === 'soru' ? cik() : gorunum === 'sonuc' ? don() : ana(); });
async function guncelle() { const v = await yenile(KOK + 'epa.json', V); if (v) { V = v; if (gorunum === 'ana') ana(); } } // açık sınav bozulmaz
async function devamEt() { guncelle(); const once = U.proMu(); if (await U.denetle() && !once) { R.kapat(); if (gorunum === 'ana') ana(); } }
ana(); guncelle(); App.addListener('resume', devamEt);
U.baslat().finally(async () => { if (U.proMu()) R.kapat(); if (gorunum === 'ana') ana(); await R.baslat(); if (gorunum === 'ana') ana(); });
