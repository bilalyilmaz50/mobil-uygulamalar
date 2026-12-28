import { Capacitor } from '@capacitor/core';
import { AdMob } from '@capacitor-community/admob';
import { BIRIM, TEST, GECIS_ARALIK_MS } from './reklam-ayar.js';

const yerel = Capacitor.isNativePlatform();
let kapali = false, hazir = false, gecisHazir = false, sonGecis = Date.now(), gizlilikFormu = false;
const altBosluk = px => document.documentElement.style.setProperty('--reklam', px + 'px');

async function gecisYukle() {
  gecisHazir = false;
  try { await AdMob.prepareInterstitial({ adId: BIRIM.gecis, isTesting: TEST }); gecisHazir = true; } catch { /* bağlantı yok */ }
}

/** Reklam hataları uygulamayı hiçbir zaman durdurmaz. */
export async function baslat() {
  if (kapali) return;
  if (!yerel) { altBosluk(56); document.body.insertAdjacentHTML('beforeend', '<div class="reklam-ornek">Banner ad space (preview)</div>'); return; }
  try {
    let izin = await AdMob.requestConsentInfo();
    if (izin.isConsentFormAvailable && izin.status === 'REQUIRED') izin = await AdMob.showConsentForm();
    gizlilikFormu = izin.privacyOptionsRequirementStatus === 'REQUIRED';
    if (!izin.canRequestAds) return;
    await AdMob.initialize({ initializeForTesting: TEST });
    hazir = true;
    await AdMob.addListener('bannerAdSizeChanged', s => altBosluk(kapali ? 0 : s.height || 0));
    await AdMob.addListener('interstitialAdDismissed', gecisYukle);
    AdMob.showBanner({ adId: BIRIM.banner, adSize: 'ADAPTIVE_BANNER', position: 'BOTTOM_CENTER', margin: 0, isTesting: TEST }).catch(() => {});
    gecisYukle();
  } catch (e) { console.warn('Reklam başlatılamadı', e); }
}

function ornekEkran(baslik, sn = 0) {
  return new Promise(bitti => {
    const d = document.createElement('dialog');
    d.className = 'reklam-tam';
    d.innerHTML = `<p><b>${baslik}</b><br>Preview: the installed app shows an AdMob ad here.</p><button class="btn" autofocus>Close</button>`;
    d.querySelector('button').onclick = () => d.close();
    d.onclose = () => { d.remove(); bitti(); };
    document.body.append(d); d.showModal();
  });
}

/** Doğal bir geçişte çağrılır; süre dolmadıysa veya reklam yoksa sessizce geçer. */
export async function gecis() {
  if (kapali || Date.now() - sonGecis < GECIS_ARALIK_MS) return;
  if (yerel && !(hazir && gecisHazir)) return;
  sonGecis = Date.now();
  if (!yerel) return ornekEkran('Full-screen ad');
  try { await AdMob.showInterstitial(); } catch { gecisYukle(); }
}

/** true: ödül verilsin. Reklam yüklenemezse kullanıcı cezalandırılmaz. */
export async function odullu() {
  if (!yerel) { await ornekEkran('Rewarded video ad'); return true; }
  if (!hazir) return true;
  try { await AdMob.prepareRewardVideoAd({ adId: BIRIM.odullu, isTesting: TEST }); } catch { return true; }
  return new Promise(async bitti => {
    let kazandi = false; const l = [];
    const son = v => { l.forEach(x => x.remove()); sonGecis = Date.now(); bitti(v); };
    l.push(await AdMob.addListener('onRewardedVideoAdReward', () => { kazandi = true; }));
    l.push(await AdMob.addListener('onRewardedVideoAdDismissed', () => setTimeout(() => son(kazandi), 200)));
    l.push(await AdMob.addListener('onRewardedVideoAdFailedToShow', () => son(true)));
    AdMob.showRewardVideoAd().catch(() => son(true));
  });
}
/** Pro üyede bütün reklamlar kalkar. */
export function kapat() { kapali = true; altBosluk(0); document.querySelector('.reklam-ornek')?.remove(); if (yerel && hazir) AdMob.removeBanner().catch(() => {}); }
export const gizlilikFormuVar = () => gizlilikFormu;
export const gizlilikFormuAc = () => AdMob.showPrivacyOptionsForm().catch(() => {});
