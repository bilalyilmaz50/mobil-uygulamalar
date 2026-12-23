import './eski.js';
import { App } from '@capacitor/app';
import * as H from './hesap.js';
import { yukle, yenile, KOK, esc } from './veri.js';
import * as R from './reklam.js';

const $ = i => document.getElementById(i), AY = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
const tl = (x, k = 2) => x.toLocaleString('tr-TR', { minimumFractionDigits: k, maximumFractionDigits: k });
let V = yukle(H.gomulu); H.veriKur(V);
const secili = n => document.querySelector(`[name=${n}]:checked`)?.value;
const satirlar = l => '<dl>' + l.map(([a, b]) => `<div><dt>${a}</dt><dd>${typeof b === 'number' ? tl(b) : b}</dd></div>`).join('') + '</dl>';
const buyuk = x => `<p class="buyuk">${tl(x)} <small>TL</small></p>`;
const bos = m => `<p class="bos">${m}</p>`;
const kopya = '<button class="btn cizgi" data-kopya>Sonucu kopyala</button>';

const radyo = (ad, l, sec) => l.map(([k, e]) => `<label><input type="radio" name="${ad}" value="${esc(k)}" ${k == sec ? 'checked' : ''}><span>${esc(e)}</span></label>`).join('');
/** Seçenekleri veriye göre kurar; kullanıcının seçimi geçerliyse korunur. */
function secenekler() {
  const yillar = Object.keys(V.yillar).sort().slice(-2), bu = String(new Date().getFullYear());
  const kur = (kutu, ad, l, vars) => { const e = secili(ad); $(kutu).innerHTML = radyo(ad, l, l.some(([k]) => k == e) ? e : vars); };
  kur('yillar', 'yil', yillar.map(y => [y, y]), yillar.includes(bu) ? bu : yillar.at(-1));
  kur('kdvOran', 'kdvOran', V.kdv.map(o => [o, '%' + o]), Math.max(...V.kdv));
  kur('krTur', 'krTur', Object.entries(V.krediVergi).map(([k, v]) => [k, v.ad]), 'ihtiyac');
  $('veriTarih').textContent = V.tarih.split('-').reverse().join('.');
}
secenekler();

const cizim = {
  maas() {
    const t = H.sayi($('maasTutar').value), net = secili('yon') === 'n', yil = secili('yil'), p = V.yillar[yil];
    $('maasEt').textContent = net ? 'Aylık net maaş' : 'Aylık brüt maaş';
    if (!(t > 0) || t > 5e7) return bos('Hesap için maaş tutarını yazın.');
    const b = net ? H.nettenBrute(t, yil) : H.bordro(Array(12).fill(t), yil), o = b[0], ort = b.reduce((s, a) => s + (net ? a.brut : a.net), 0) / 12;
    const altinda = o.brut < p.asgariBrut - .5;
    return `<div class="fis"><h2>Ocak ${yil} ${net ? 'brüt' : 'net'} maaş</h2>${buyuk(net ? o.brut : o.net)}
${satirlar([['Brüt maaş', o.brut], ['SGK işçi payı', o.sgk], ['İşsizlik işçi payı', o.issizlik], ['Gelir vergisi', o.vergi], ['Damga vergisi', o.damga], ['Net maaş', o.net], ['İşverene maliyet', o.isveren]])}
${altinda ? `<p class="not uyari">Bu tutar ${yil} brüt asgari ücretinin (${tl(p.asgariBrut)} TL) altında.</p>` : ''}
${p.durum !== 'kesin' ? `<p class="not uyari">Tahmini sonuç. ${esc(p.not)}</p>` : ''}
<p class="not">Bekâr/evli ayrımı yoktur. Prim teşviki, BES, engellilik indirimi ve yan ödemeler dâhil değildir.</p>${kopya}</div>
<div class="fis"><h2>Ay ay ${net ? 'brüt' : 'net'} · yıl ortalaması ${tl(ort)} TL</h2><table><thead><tr><th>Ay</th><th>${net ? 'Brüt' : 'Net'}</th><th>Gelir vergisi</th><th>Dilim</th></tr></thead><tbody>${b.map(a => `<tr><td>${AY[a.ay]}</td><td><b>${tl(net ? a.brut : a.net)}</b></td><td>${tl(a.vergi)}</td><td>%${Math.round(a.dilim * 100)}</td></tr>`).join('')}</tbody></table></div>`;
  },
  kidem() {
    const g = $('kGiris').value, c = $('kCikis').value, brut = H.sayi($('kBrut').value);
    if (!g || !c || !(brut > 0)) return bos('Tarihleri ve brüt maaşı girin.');
    if (c < V.kidemTavan[0][0]) return bos(`${V.kidemTavan[0][0].slice(0, 4)} ve sonrasındaki çıkış tarihleri hesaplanır.`);
    const k = H.kidemIhbar({ giris: g, cikis: c, brut, yanHak: H.sayi($('kYan').value) || 0, yillikEk: H.sayi($('kEk').value) || 0, vergiOrani: +$('kVergi').value });
    if (!k) return bos('Çıkış tarihi giriş tarihinden sonra olmalı.');
    return `<div class="fis"><h2>Net kıdem tazminatı</h2>${buyuk(k.kidemNet)}
${satirlar([['Çalışma süresi', `${k.sure.yil} yıl ${k.sure.ay} ay ${k.sure.gun} gün`], ['Giydirilmiş brüt ücret', k.giydirilmis], ['Dönem tavanı', k.tavan], ['Brüt kıdem', k.kidemBrut], ['Damga vergisi', k.kidemDamga]])}
${k.hak ? '' : '<p class="not uyari">Kıdem tazminatı için aynı işverende en az 1 yıl çalışmış olmak gerekir.</p>'}
${k.tavanAsildi && k.hak ? '<p class="not">Ücret tavanı aştığı için hesap tavan üzerinden yapıldı.</p>' : ''}
${k.tavanGuncel ? '' : '<p class="not uyari">Bu tarihin kıdem tavanı henüz yüklü değil; son bilinen tavan kullanıldı.</p>'}
<p class="not">Giriş ve çıkış günü süreye dâhildir. Hak, işten ayrılma nedenine bağlıdır; istifada kural olarak doğmaz.</p>${kopya}</div>
<div class="fis"><h2>Net ihbar tazminatı · ${k.hafta} hafta</h2>${buyuk(k.ihbarNet)}
${satirlar([['Brüt ihbar', k.ihbarBrut], ['Gelir vergisi', k.ihbarVergi], ['Damga vergisi', k.ihbarDamga]])}
<p class="not">İhbar süresi verilmeden çıkarılan işçiye ödenir. İhbar tazminatında tavan yoktur.</p></div>`;
  },
  kdv() {
    const t = H.sayi($('kdvTutar').value), d = secili('kdvYon') === 'd', o = +secili('kdvOran');
    $('kdvEt').textContent = d ? 'KDV dâhil tutar' : 'KDV hariç tutar';
    if (!(t > 0)) return bos('Hesap için tutarı yazın.');
    const k = H.kdv(t, o, d);
    return `<div class="fis"><h2>${d ? 'KDV hariç tutar' : 'KDV dâhil toplam'}</h2>${buyuk(d ? k.haric : k.dahil)}${satirlar([['KDV hariç', k.haric], [`KDV %${o}`, k.kdv], ['KDV dâhil', k.dahil]])}${kopya}</div>`;
  },
  kredi() {
    const tutar = H.sayi($('krTutar').value), faiz = H.sayi($('krFaiz').value), vade = H.sayi($('krVade').value), tur = secili('krTur'), v = V.krediVergi[tur];
    if (!(tutar > 0) || !(faiz >= 0) || !Number.isInteger(vade) || vade < 1) return bos('Tutar, faiz ve vadeyi girin.');
    if (vade > 360 || faiz > 50) return bos('Vade en çok 360 ay, aylık faiz en çok %50 olabilir.');
    const k = H.kredi({ tutar, faiz, vade, tur });
    return `<div class="fis"><h2>Aylık taksit</h2>${buyuk(k.taksit)}${satirlar([['Toplam geri ödeme', k.toplam], ['Toplam faiz', k.faiz], ['KKDF ve BSMV', k.vergi]])}
<p class="not">Dosya masrafı, sigorta ve ekspertiz ücreti dâhil değildir. Bankanız farklı yuvarlama yapabilir. Yasal vade ve tutar sınırlarını bankanıza sorun.</p>${kopya}</div>
<div class="fis"><details><summary>Ödeme planını göster</summary><table><thead><tr><th>Ay</th><th>Anapara</th><th>Faiz+vergi</th><th>Kalan</th></tr></thead><tbody>${k.plan.map(a => `<tr><td>${a.n}</td><td>${tl(a.ana)}</td><td>${tl(a.faiz + a.vergi)}</td><td>${tl(a.kalan)}</td></tr>`).join('')}</tbody></table></details></div>`;
  },
};

const alanlar = () => document.querySelectorAll('main input,main select');
const anahtar = e => e.type === 'radio' ? 'r:' + e.name : e.id;
let durum = {};
try { durum = JSON.parse(localStorage.getItem('hesap') || '{}') || {}; } catch { /* yok */ }
for (const e of alanlar()) { const v = durum[anahtar(e)]; if (v !== undefined) e.type === 'radio' ? e.checked = e.value === v : e.value = v; }
function sakla(sekme) {
  for (const e of alanlar()) if (e.type !== 'radio' || e.checked) durum[anahtar(e)] = e.value;
  durum.sekme = sekme;
  try { localStorage.setItem('hesap', JSON.stringify(durum)); } catch { /* yok */ }
}

let aktif, gecisSayisi = 0;
const ciz = () => { document.querySelector(`#${aktif} .sonuc`).innerHTML = cizim[aktif](); sakla(aktif); };
function ac(t) {
  aktif = t;
  document.querySelectorAll('main>section').forEach(s => { s.hidden = s.id !== t; });
  document.querySelectorAll('nav button').forEach(b => b.setAttribute('aria-selected', b.dataset.t === t));
  scrollTo(0, 0); ciz();
}
document.querySelector('nav').onclick = async e => {
  const t = e.target.dataset.t; if (!t || t === aktif) return;
  if (++gecisSayisi >= 3) await R.gecis();
  ac(t);
};
document.querySelector('main').addEventListener('input', ciz);
document.querySelector('main').addEventListener('focusout', e => { // binlik ayırıcı
  if (e.target.inputMode !== 'decimal' || e.target.id === 'krFaiz') return;
  const s = H.sayi(e.target.value); if (s > 0) e.target.value = tl(s, Number.isInteger(s) ? 0 : 2);
});
document.querySelector('main').addEventListener('click', async e => {
  const b = e.target.closest('[data-kopya]'); if (!b) return;
  const f = b.closest('.fis');
  const metin = [f.querySelector('h2').textContent + ': ' + f.querySelector('.buyuk').textContent, ...[...f.querySelectorAll('dl div')].map(d => d.children[0].textContent + ': ' + d.children[1].textContent)].join('\n');
  try { await navigator.clipboard.writeText(metin); b.textContent = 'Kopyalandı'; } catch { b.textContent = 'Kopyalanamadı'; }
  setTimeout(() => { b.textContent = 'Sonucu kopyala'; }, 1600);
});
$('hakkinda').onclick = () => { $('reklamTercih').hidden = !R.gizlilikFormuVar(); $('hk').showModal(); };
$('hkKapat').onclick = () => $('hk').close();
$('reklamTercih').onclick = R.gizlilikFormuAc;
App.addListener('backButton', () => { const d = document.querySelector('dialog[open]'); d ? d.close() : aktif !== 'maas' ? ac('maas') : App.exitApp(); });
ac(cizim[durum.sekme] ? durum.sekme : 'maas');
R.baslat();
async function guncelle() {
  const v = await yenile(KOK + 'hesap.json', V); if (!v) return;
  V = v; H.veriKur(v); secenekler(); ciz();
}
guncelle();
App.addListener('resume', guncelle);
