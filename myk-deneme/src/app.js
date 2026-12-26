import './eski.js';
import { App } from '@capacitor/app';
import gomulu from '../../veri/sorular.json' with { type: 'json' };
import { yukle, yenile, KOK, esc } from './veri.js';
import * as S from './sinav.js';
import * as R from './reklam.js';
import logo from './logo.png';

const SITE = 'https://linkosgb.com.tr/';
/** LİNK OSGB tanıtım bölümü. Metin, seçilen meslek veya eğitime göre açılır. */
const tanitim = egitim => `<section class="osgb"><img src="${logo}" alt="LİNK OSGB" width="250">
<h2>İstanbul'da işe giriş sağlık raporu</h2>
<p>${egitim ? 'İSG, yüksekte çalışma ve yangın eğitimi mi alacaksınız?' : 'Mesleki yeterlilik belgesi mi alacaksınız?'} Sağlık raporunuz ve belgeniz için LİNK OSGB'ye başvurabilirsiniz.</p>
<ul><li>İşe giriş ve periyodik muayene raporu</li><li>Akciğer grafisi, işitme ve solunum testi, EKG, göz muayenesi, kan tetkikleri</li><li>İSG, yüksekte çalışma ve yangın eğitimleri</li><li>MYK mesleki yeterlilik belgesi başvurusu</li></ul>
<a class="btn" href="https://wa.me/905406224702" target="_blank" rel="noopener">WhatsApp'tan yazın</a>
<a class="btn cizgi" href="tel:+902166224702">Arayın: 0216 622 47 02</a>
<a class="btn cizgi" href="${SITE}ise-giris-saglik-raporu/" target="_blank" rel="noopener">Sağlık raporu hakkında bilgi</a>
<p class="kucuk">Sancaktepe, İstanbul. Hafta içi 09.00-17.00. Bu uygulama eğitim belgesi veya sağlık raporu vermez.</p></section>`;
let V = yukle(gomulu);
const ekran = document.getElementById('ekran');
const SEKIL = { // özgün levha çizimleri
  kaynakci: '<path d="M14 40V24a18 18 0 0 1 36 0v16l-8 14H22z"/><path d="M21 27h22v9H21z"/>',
  iskele: '<path d="M14 6v52M50 6v52M8 20h48M8 42h48M14 42 50 20M8 58h12M44 58h12"/>',
  kalipci: '<path d="M10 14h32v12H10zM42 16c8 0 12 4 12 10M26 26v32"/>',
  isg: '<path d="M32 8 12 15v16c0 13 8 21 20 26 12-5 20-13 20-26V15z"/><path d="m23 32 7 7 12-14"/>',
  yuksekte: '<path d="M8 10h48M44 10v14L32 30"/><circle cx="26" cy="22" r="5"/><path d="M26 27v15M26 32l10 4M26 42l-8 14M26 42l8 14M20 34h12"/>',
  yangin: '<path d="M22 24h16v32H22zM26 24v-8h8v8M34 16l12-4M46 12v8M26 16H16v12M22 36h16"/>',
};
const bosKayit = () => ({ meslek: null, cozulen: {}, yanlis: [], gecmis: [], denemeGun: '', son: [], oturum: null });
let K = bosKayit();
try { K = { ...K, ...JSON.parse(localStorage.getItem('kayit') || '{}') }; } catch { /* yok */ }
const sakla = () => { try { localStorage.setItem('kayit', JSON.stringify(K)); } catch { /* yok */ } };
const meslek = () => V.meslekler.find(m => m.id === K.meslek) || V.meslekler[0];
const gunOnce = n => { const d = new Date(Date.now() - n * 864e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const bugun = () => gunOnce(0);
const yanlislar = () => V.sorular.filter(s => K.yanlis.includes(s.id) && ((s.grup === 'ortak' && meslek().ortak !== 0) || s.grup === meslek().id));
let gorunum = 'ana', O = null, sayac = 0;

function sor(baslik, metin, evet) {
  const d = document.getElementById('onay'); d.querySelector('h2').textContent = baslik; d.querySelector('p').textContent = metin; d.querySelector('[value="1"]').textContent = evet;
  return new Promise(b => {
    const bitir = v => { d.onclick = d.oncancel = null; d.close(); b(v); };
    d.onclick = e => { if (e.target.value) bitir(e.target.value === '1'); };
    d.oncancel = e => { e.preventDefault(); bitir(false); }; d.showModal();
  });
}
const goster = h => { ekran.innerHTML = h; scrollTo(0, 0); };

function ana() {
  gorunum = 'ana'; clearInterval(sayac); const m = meslek(), y = yanlislar().length, son = K.gecmis.filter(g => g.m === m.id).at(-1);
  const konular = (grup, l) => Object.entries(l).map(([k, ad]) => {
    const t = V.sorular.filter(s => s.grup === grup && s.konu === k), c = t.filter(s => K.cozulen[s.id]).length;
    return `<li><button data-is="konu" data-g="${esc(grup)}" data-k="${esc(k)}"><span>${esc(ad)}</span><i>${c}/${t.length}</i><u style="--y:${c / t.length * 100}%"></u></button></li>`;
  }).join('');
  const sira = (ad, l) => l.length ? `<h2 class="sirabas">${ad}</h2><div class="meslek">${l.map(x => `<button data-is="meslek" data-m="${esc(x.id)}" aria-pressed="${x === m}"><span class="levha"><svg viewBox="0 0 64 64" aria-hidden="true">${SEKIL[x.id] || '<path d="M10 40a22 22 0 0 1 44 0M6 40h52M32 18v10"/>'}</svg></span>${esc(x.ad)}</button>`).join('')}</div>` : '';
  const yeniSayi = V.sorular.filter(s => s.eklendi >= gunOnce(7) && (s.grup === m.id || (s.grup === 'ortak' && m.ortak !== 0))).length;
  goster(`<div class="tepe"><div class="ic"><h1>Usta Sınav</h1>${sira('Meslekler', V.meslekler.filter(x => x.tur !== 'egitim'))}${sira('Eğitimler', V.meslekler.filter(x => x.tur === 'egitim'))}
<button class="btn sari" data-is="deneme">${K.oturum ? 'Yarım kalan denemeye dön' : 'Deneme sınavına başla'}</button>
<p class="kucuk">${S.DENEME_SORU} soru, ${S.DENEME_DK} dakika, geçme notu ${S.GECME}.${son ? ` Son denemeniz: ${son.y}` : ''}${!K.oturum && K.denemeGun === bugun() ? '<br>Bugünkü ek denemeler kısa bir reklamla açılır.' : ''}</p></div></div>
<div class="ic"><section><button class="btn" data-is="karisik">Rastgele ${S.TEST_SORU} soru çöz</button><p class="kucuk">Her seferinde farklı sorular gelir.${yeniSayi ? ` Son 7 günde ${yeniSayi} yeni soru eklendi.` : ''}</p></section>${y ? `<section><div class="kart"><h2>Yanlışlarım: ${y} soru</h2><p>Doğru cevapladığınız soru listeden çıkar.</p><button class="btn" data-is="yanlis">Yanlışları tekrar çöz</button></div></section>` : ''}
<section><h2>${esc(m.ad)} konuları</h2><p class="kucuk">${esc(m.bilgi)}</p><ul class="liste">${konular(m.id, m.konular)}</ul></section>
${m.ortak === 0 ? '' : `<section><h2>Ortak güvenlik konuları</h2><p class="kucuk">Bütün meslekler için geçerlidir.</p><ul class="liste">${konular('ortak', V.ortakKonular)}</ul></section>`}
${tanitim(m.tur === 'egitim')}
<footer>Bu uygulama Mesleki Yeterlilik Kurumunun veya başka bir kamu kurumunun uygulaması değildir. Sorular özgündür, resmî sınav sorusu değildir. İş yerinizde her zaman yetkilinin talimatına uyun.<br>
Kaynaklar: <a href="https://www.mevzuat.gov.tr" target="_blank" rel="noopener">mevzuat.gov.tr</a>, <a href="https://www.myk.gov.tr" target="_blank" rel="noopener">myk.gov.tr</a>, <a href="https://www.csgb.gov.tr" target="_blank" rel="noopener">csgb.gov.tr</a><br>
Sorular internet varken güncellenir. Son güncelleme: ${V.tarih.split('-').reverse().join('.')}. ${R.gizlilikFormuVar() ? '<br><button data-is="tercih">Reklam tercihleri</button>' : ''}</footer></div>`);
}

function basla(tur, baslik, sorular) {
  O = { tur, baslik, m: meslek().id, sorular, cevap: Array(sorular.length).fill(null), i: 0, bitis: tur === 'deneme' ? Date.now() + S.DENEME_DK * 6e4 : 0 };
  if (tur === 'deneme') { K.oturum = O; sakla(); }
  soru();
}
const kalan = () => { const s = Math.max(0, Math.ceil((O.bitis - Date.now()) / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function soru() {
  gorunum = 'soru'; clearInterval(sayac); const s = O.sorular[O.i], c = O.cevap[O.i], sinav = O.tur === 'deneme', acik = !sinav && c !== null, son = O.i === O.sorular.length - 1;
  goster(`<div class="cubuk"><div class="ic"><button data-is="cik">Çık</button><span>${O.i + 1} / ${O.sorular.length}</span><span id="sure">${sinav ? kalan() : ''}</span></div></div><div class="ilerle" style="--y:${(O.i + 1) / O.sorular.length * 100}%"></div>
<div class="ic"><p class="kucuk" style="margin-top:16px">${esc(O.baslik)}</p><h1 class="soru" style="margin-top:4px">${esc(s.soru)}</h1>
<div class="sik">${s.sik.map((x, i) => { const d = acik && i === s.dogru, y = acik && i === c && !d; return `<button data-is="sik" data-i="${i}" class="${d ? 'd' : y ? 'y' : c === i ? 'sec' : ''}" ${acik ? 'disabled' : ''}><b>${'ABCD'[i]}</b><span>${esc(x)}</span>${d ? '<em>Doğru</em>' : y ? '<em>Yanlış</em>' : ''}</button>`; }).join('')}</div>
${acik ? `<div class="acik" role="status">${esc(s.aciklama)}${s.kaynak ? `<br><small>Kaynak: ${esc(s.kaynak)}</small>` : ''}</div>` : ''}
<div class="alt ${sinav ? '' : 'tek'}">${sinav ? `<button class="btn cizgi" data-is="onceki" ${O.i ? '' : 'disabled style="visibility:hidden"'}>Önceki</button>` : ''}
${sinav || acik ? `<button class="btn" data-is="${son ? 'bitir' : 'sonraki'}">${son ? 'Bitir' : 'Sonraki'}</button>` : ''}</div></div>`);
  if (sinav) sayac = setInterval(() => { const e = document.getElementById('sure'); if (e) e.textContent = kalan(); if (Date.now() >= O.bitis) sonuc(); }, 500);
}
function sonuc() {
  gorunum = 'sonuc'; clearInterval(sayac); const p = S.puanla(O), sinav = O.tur === 'deneme', gecti = p.yuzde >= S.GECME;
  if (sinav) {
    O.sorular.forEach((s, i) => S.isle(K, s, O.cevap[i] === s.dogru));
    K.gecmis = [...K.gecmis, { t: bugun(), m: O.m, y: p.yuzde }].slice(-50); K.oturum = null; sakla();
  }
  const kotu = O.sorular.map((s, i) => [s, O.cevap[i]]).filter(([s, c]) => c !== s.dogru);
  goster(`<div class="sonuc" style="--sr:${gecti ? '#00713d' : '#0057b8'}"><div class="ic"><strong>${p.yuzde}</strong><h2>${sinav ? (gecti ? 'Geçtiniz' : `Geçme notu ${S.GECME}, biraz daha çalışın`) : 'Test bitti'}</h2><p>${p.toplam} soruda ${p.dogru} doğru</p></div></div>
<div class="ic"><div class="alt"><button class="btn cizgi" data-is="ana">Ana sayfa</button><button class="btn" data-is="yanlis" ${yanlislar().length ? '' : 'disabled hidden'}>Yanlışları çöz</button></div>
${kotu.length ? `<section><h2>Gözden geçirin</h2>${kotu.map(([s, c]) => `<div class="ince"><p><b>${esc(s.soru)}</b></p>${c === null ? '<p class="yy">Boş bıraktınız</p>' : `<p class="yy">Cevabınız: ${esc(s.sik[c])}</p>`}<p class="dy">Doğrusu: ${esc(s.sik[s.dogru])}</p><p class="kucuk">${esc(s.aciklama)}</p></div>`).join('')}</section>` : ''}
${gecti ? `${tanitim(V.meslekler.find(x => x.id === O.m)?.tur === 'egitim')}` : ''}</div>`);
}
async function cik() {
  if (O.tur === 'deneme' && !await sor('Denemeden çıkılsın mı?', 'Cevaplarınız kalır ama süre işlemeye devam eder.', 'Çık')) return;
  ana();
}
const IS = {
  meslek(d) { if (K.oturum && K.oturum.m !== d.m) K.oturum = null; K.meslek = d.m; sakla(); ana(); },
  async deneme() {
    if (K.oturum) { O = K.oturum; return Date.now() >= O.bitis ? sonuc() : soru(); }
    if (K.denemeGun === bugun()) {
      if (!await sor('Yeni deneme', 'Günün ilk denemesi ücretsizdir. Yenisi için kısa bir reklam izleyin.', 'Reklamı izle')) return;
      if (!await R.odullu()) return;
    }
    K.denemeGun = bugun(); const l = S.deneme(V.sorular, meslek(), K.son); K.son = l.map(s => s.id); basla('deneme', meslek().ad + ' denemesi', l);
  },
  konu(d) { basla('konu', d.g === 'ortak' ? V.ortakKonular[d.k] : meslek().konular[d.k], S.konuTesti(V.sorular, d.g, d.k, K.cozulen)); },
  karisik() { basla('konu', 'Rastgele test', S.karisik(V.sorular, meslek(), K.cozulen, gunOnce(14))); },
  yanlis() { const l = yanlislar(); if (l.length) basla('konu', 'Yanlışlarım', S.karistir(l).slice(0, 20).map(s => S.hazirla(s))); },
  sik(d) {
    const s = O.sorular[O.i]; O.cevap[O.i] = +d.i;
    if (O.tur !== 'deneme') S.isle(K, s, +d.i === s.dogru);
    sakla(); const y = scrollY; soru(); scrollTo(0, y);
    if (O.tur !== 'deneme') document.querySelector('.alt').scrollIntoView({ block: 'end', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  },
  onceki() { O.i--; sakla(); soru(); }, sonraki() { O.i++; sakla(); soru(); },
  async bitir() {
    const b = O.cevap.filter(c => c === null).length;
    if (b && !await sor('Sınav bitsin mi?', `${b} soruyu boş bıraktınız.`, 'Bitir')) return;
    if (gorunum === 'soru') sonuc();
  },
  async ana() { await R.gecis(); ana(); }, cik, tercih: R.gizlilikFormuAc,
};
ekran.addEventListener('click', e => { const b = e.target.closest('[data-is]'); if (b && !b.disabled) IS[b.dataset.is](b.dataset); });
App.addListener('backButton', () => { const d = document.querySelector('dialog[open]'); if (d) return d.dispatchEvent(new Event('cancel', { cancelable: true })); gorunum === 'ana' ? App.exitApp() : gorunum === 'soru' ? cik() : ana(); });
async function guncelle() { const v = await yenile(KOK + 'sorular.json', V); if (v) { V = v; if (gorunum === 'ana') ana(); } } // açık sınav bozulmaz
ana(); R.baslat().then(() => { if (gorunum === 'ana') ana(); }); guncelle(); App.addListener('resume', guncelle);
