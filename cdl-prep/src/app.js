import './eski.js';
import { App } from '@capacitor/app';
import gomulu from '../../veri/cdl.json' with { type: 'json' };
import { yukle, yenile, KOK, esc } from './veri.js';
import * as S from './sinav.js';
import * as R from './reklam.js';

let V = yukle(gomulu);
const ekran = document.getElementById('ekran');
const HEDEF = { a: ['Class A', ['general', 'air', 'combo']], b: ['Class B', ['general', 'air']], p: ['Bus', ['general', 'air', 'passenger']], s: ['School bus', ['general', 'air', 'passenger', 'school']] };
let K = { hedef: 'a', d: {}, gecmis: [], denemeGun: '', son: {}, oturum: null };
try { K = { ...K, ...JSON.parse(localStorage.getItem('kayit') || '{}') }; } catch { /* yok */ }
if (!HEDEF[K.hedef]) K.hedef = 'a';
const sakla = () => { try { localStorage.setItem('kayit', JSON.stringify(K)); } catch { /* yok */ } };
const gunOnce = n => { const d = new Date(Date.now() - n * 864e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const bugun = () => gunOnce(0);
const test = id => V.testler.find(t => t.id === id);
const havuz = (g, k) => V.sorular.filter(s => s.grup === g && (!k || s.konu === k));
const bilinen = l => l.filter(s => K.d[s.id] === 1).length;
const yanlislar = () => V.sorular.filter(s => K.d[s.id] === 0);
const cogul = (n, s) => `${n} ${s}${n === 1 ? '' : 's'}`;
const tarih = t => new Date(t + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
let gorunum = 'ana', T = null, O = null, sayac = 0;

function sor(baslik, metin, evet) {
  const d = document.getElementById('onay'); d.querySelector('h2').textContent = baslik; d.querySelector('p').textContent = metin; d.querySelector('[value="1"]').textContent = evet;
  return new Promise(b => {
    const bitir = v => { d.onclick = d.oncancel = null; d.close(); b(v); };
    d.onclick = e => { if (e.target.value) bitir(e.target.value === '1'); };
    d.oncancel = e => { e.preventDefault(); bitir(false); }; d.showModal();
  });
}
const goster = h => { ekran.innerHTML = h; scrollTo(0, 0); };
const yol = (n, t) => `<u class="yol" style="--y:${t ? n / t * 100 : 0}%"></u>`;
const ust = ad => `<header class="ust"><div class="ic"><button data-is="geri">Back to ${ad}</button></div></header>`;

function ana() {
  gorunum = 'ana'; clearInterval(sayac); const gerek = HEDEF[K.hedef][1], y = yanlislar().length, yeni = V.sorular.filter(s => s.eklendi >= gunOnce(7)).length;
  const satir = t => { const h = havuz(t.id), b = bilinen(h), g = K.gecmis.filter(x => x.m === t.id).at(-1);
    return `<li><button data-is="test" data-t="${t.id}"><span>${esc(t.ad)}</span><i class="${g ? (g.gecti ? 'gg' : 'kk') : ''}">${g ? `Exam ${g.y}%` : `${b} of ${h.length}`}</i>${yol(b, h.length)}</button></li>`; };
  goster(`<div class="tepe"><div class="ic"><h1>Exit 80</h1><p>CDL knowledge test practice</p>
<div class="hedef" role="group" aria-label="License goal">${Object.entries(HEDEF).map(([k, [ad]]) => `<button data-is="hedef" data-h="${k}" aria-pressed="${k === K.hedef}">${ad}</button>`).join('')}</div></div></div>
<div class="ic">${K.oturum ? `<section class="kart"><h2>Exam in progress</h2><p>${esc(test(K.oturum.m)?.ad || '')}, question ${K.oturum.i + 1} of ${K.oturum.sorular.length}</p><button class="btn" data-is="deneme">Continue exam</button></section>` : ''}
<section><h2>Tests for your ${K.hedef === 'a' || K.hedef === 'b' ? HEDEF[K.hedef][0] + ' CDL' : HEDEF[K.hedef][0].toLowerCase() + ' CDL'}</h2><p class="kucuk">The road fills up as you get questions right.</p><ul class="liste">${gerek.map(g => satir(test(g))).join('')}</ul></section>
<div class="ikili"><button class="kare" data-is="karisik"><b>Quick 10</b><span>Mixed questions${yeni ? `, ${yeni} new this week` : ''}</span></button><button class="kare" data-is="sayilar"><b>Numbers to know</b><span>PSI, distances, limits</span></button></div>
${y ? `<section class="kart"><h2>${cogul(y, 'missed question')}</h2><p>Answer one correctly and it leaves this list.</p><button class="btn" data-is="yanlis">Review missed questions</button></section>` : ''}
<section><h2>More tests and endorsements</h2><ul class="liste">${V.testler.filter(t => !gerek.includes(t.id)).map(satir).join('')}</ul></section>
<footer><p>Exit 80 is an independent study app. It is not affiliated with or endorsed by FMCSA, AAMVA or any state licensing agency. Questions are our own, not actual test questions. Always check your state's current CDL manual.</p>
<p>Sources: <a href="https://www.fmcsa.dot.gov/registration/commercial-drivers-license" target="_blank" rel="noopener">fmcsa.dot.gov</a>, <a href="https://www.ecfr.gov/current/title-49" target="_blank" rel="noopener">ecfr.gov, Title 49</a></p>
<p>Questions update when you are online. Last update: ${tarih(V.tarih)}.</p>
<p><a href="https://bilalyilmaz50.github.io/mobil-uygulamalar/cdl.html" target="_blank" rel="noopener">Privacy policy</a>${R.gizlilikFormuVar() ? ' <button data-is="tercih">Ad privacy choices</button>' : ''}</p></footer></div>`);
}

function testEkrani(id = T) {
  T = id; gorunum = 'test'; clearInterval(sayac); const t = test(id), g = K.gecmis.filter(x => x.m === id).slice(-5), n = Math.ceil(t.soru * S.GECME / 100);
  goster(`${ust('all tests')}<div class="ic"><div class="tabela"><span class="cikis">Pass ${S.GECME}%</span><h1>${esc(t.ad)}</h1><p>${t.soru} questions, ${t.soru} minutes. Get ${n} right to pass.</p>
<button class="btn beyaz" data-is="deneme">${K.oturum?.m === id ? 'Continue exam' : 'Start practice exam'}</button>${!K.oturum && K.denemeGun === bugun() ? '<p class="kucuk">You used today\'s free exam. A short video ad unlocks another.</p>' : ''}</div>
<p>${esc(t.bilgi)}</p>
${g.length ? `<p class="sonlar"><b>Recent exams</b> ${g.map(x => `<span class="${x.gecti ? 'gg' : 'kk'}">${x.y}%</span>`).join(' ')}</p>` : ''}
<section><h2>Practice by topic</h2><ul class="liste">${Object.entries(t.konular).map(([k, ad]) => { const h = havuz(id, k), b = bilinen(h); return `<li><button data-is="konu" data-k="${esc(k)}"><span>${esc(ad)}</span><i>${b} of ${h.length}</i>${yol(b, h.length)}</button></li>`; }).join('')}</ul></section>
<p class="kucuk">The number of questions and the time limit can differ in your state.</p></div>`);
}
function sayilar() {
  gorunum = 'sayilar';
  goster(`${ust('home')}<div class="ic"><h1 class="bas">Numbers to know</h1>${V.sayilar.map(b => `<section><h2>${esc(b.baslik)}</h2><dl>${b.satir.map(([a, c]) => `<div><dt>${esc(a)}</dt><dd>${esc(c)}</dd></div>`).join('')}</dl></section>`).join('')}</div>`);
}

function basla(tur, baslik, sorular, m = null) {
  O = { tur, baslik, m, sorular, cevap: Array(sorular.length).fill(null), i: 0, bitis: tur === 'deneme' ? Date.now() + sorular.length * 6e4 : 0 };
  if (tur === 'deneme') { K.oturum = O; sakla(); }
  soru();
}
const kalan = () => { const s = Math.max(0, Math.ceil((O.bitis - Date.now()) / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function soru() {
  gorunum = 'soru'; clearInterval(sayac); const s = O.sorular[O.i], c = O.cevap[O.i], sinav = O.tur === 'deneme', acik = !sinav && c !== null, son = O.i === O.sorular.length - 1;
  goster(`<header class="ust"><div class="ic"><button data-is="cik">Exit</button><b>${O.i + 1} of ${O.sorular.length}</b><span id="sure">${sinav ? kalan() : ''}</span></div>${yol(O.i + 1, O.sorular.length)}</header>
<div class="ic"><p class="kucuk konu">${esc(O.baslik)}</p><h1 class="soru">${esc(s.soru)}</h1>
<div class="sik">${s.sik.map((x, i) => { const d = acik && i === s.dogru, y = acik && i === c && !d; return `<button data-is="sik" data-i="${i}" class="${d ? 'd' : y ? 'y' : c === i ? 'sec' : ''}" ${acik ? 'disabled' : ''}><b>${'ABCD'[i]}</b><span>${esc(x)}</span>${d ? '<em>Correct</em>' : y ? '<em>Wrong</em>' : ''}</button>`; }).join('')}</div>
${acik ? `<div class="acik" role="status">${esc(s.aciklama)}<small>Source: ${esc(s.kaynak)}. <a href="mailto:bilal@linkosgb.com.tr?subject=${encodeURIComponent('Exit 80 question ' + s.id)}">Report a problem</a></small></div>` : ''}
<div class="alt ${sinav ? '' : 'tek'}">${sinav ? `<button class="btn cizgi" data-is="onceki" ${O.i ? '' : 'disabled style="visibility:hidden"'}>Previous</button>` : ''}
${sinav || acik ? `<button class="btn" data-is="${son ? 'bitir' : 'sonraki'}">${son ? 'Finish' : 'Next'}</button>` : ''}</div></div>`);
  if (sinav) sayac = setInterval(() => { const e = document.getElementById('sure'); if (e) e.textContent = kalan(); if (Date.now() >= O.bitis) sonuc(); }, 500);
}
function sonuc() {
  gorunum = 'sonuc'; clearInterval(sayac); const p = S.puanla(O), sinav = O.tur === 'deneme', gecti = p.dogru >= p.gerek;
  if (sinav) {
    O.sorular.forEach((s, i) => { K.d[s.id] = O.cevap[i] === s.dogru ? 1 : 0; });
    K.gecmis = [...K.gecmis, { t: bugun(), m: O.m, y: p.yuzde, gecti }].slice(-80); K.oturum = null; sakla();
  }
  const kotu = O.sorular.map((s, i) => [s, O.cevap[i]]).filter(([s, c]) => c !== s.dogru);
  goster(`<div class="sonuc ${gecti ? '' : 'az'}"><div class="ic"><strong>${p.yuzde}%</strong><h1>${sinav ? (gecti ? 'You passed' : 'Not yet. Keep practicing.') : 'Practice done'}</h1><p>${p.dogru} of ${p.toplam} correct${sinav ? `, ${p.gerek} needed to pass` : ''}</p></div></div>
<div class="ic"><div class="alt ${kotu.length ? '' : 'tek'}"><button class="btn cizgi" data-is="bitti">Done</button>${kotu.length ? '<button class="btn" data-is="yanlis">Practice missed</button>' : ''}</div>
${kotu.length ? `<section><h2>Go over these</h2>${kotu.map(([s, c]) => `<div class="ince"><p><b>${esc(s.soru)}</b></p><p class="yy">${c === null ? 'You left this blank' : `Your answer: ${esc(s.sik[c])}`}</p><p class="dy">Correct: ${esc(s.sik[s.dogru])}</p><p class="kucuk">${esc(s.aciklama)}</p></div>`).join('')}</section>` : ''}</div>`);
}
const don = () => O?.m && test(O.m) ? testEkrani(O.m) : ana();
async function cik() {
  if (O.tur === 'deneme' && !await sor('Leave the exam?', 'Your answers are saved, but the clock keeps running.', 'Leave')) return;
  if (gorunum === 'soru') don();
}
const IS = {
  hedef(d) { K.hedef = d.h; sakla(); ana(); }, test(d) { testEkrani(d.t); }, sayilar, geri: ana,
  async deneme() {
    if (K.oturum && (gorunum === 'ana' || K.oturum.m === T)) { O = K.oturum; return Date.now() >= O.bitis ? sonuc() : soru(); }
    if (K.oturum) { if (!await sor('Start a new exam?', `Your unfinished ${test(K.oturum.m)?.ad || ''} exam will be closed.`, 'Start new')) return; }
    if (K.denemeGun === bugun()) {
      if (!await sor('Unlock another exam', 'Your first exam each day is free. Watch a short video ad to take another one. Topic practice is always free.', 'Watch ad')) return;
      if (!await R.odullu()) return;
    }
    const t = test(T), l = S.deneme(V.sorular, t, K.son[T]); K.denemeGun = bugun(); K.son[T] = l.map(s => s.id); basla('deneme', t.ad + ' exam', l, T);
  },
  konu(d) { basla('konu', test(T).konular[d.k], S.calis(havuz(T, d.k), K.d, gunOnce(14)), T); },
  karisik() { basla('konu', 'Quick 10', S.calis(V.sorular.filter(s => HEDEF[K.hedef][1].includes(s.grup)), K.d, gunOnce(14))); },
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
};
ekran.addEventListener('click', e => { const b = e.target.closest('[data-is]'); if (b && !b.disabled) IS[b.dataset.is](b.dataset); });
App.addListener('backButton', () => { const d = document.querySelector('dialog[open]'); if (d) return d.dispatchEvent(new Event('cancel', { cancelable: true })); gorunum === 'ana' ? App.exitApp() : gorunum === 'soru' ? cik() : gorunum === 'sonuc' ? don() : ana(); });
async function guncelle() { const v = await yenile(KOK + 'cdl.json', V); if (v) { V = v; if (gorunum === 'ana') ana(); } } // açık sınav bozulmaz
ana(); R.baslat().then(() => { if (gorunum === 'ana') ana(); }); guncelle(); App.addListener('resume', guncelle);
