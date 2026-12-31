import { Capacitor } from '@capacitor/core';
import { NativePurchases } from '@capgo/native-purchases';
// Play Console'daki tek seferlik ürün: "no_ads". Ürün mağazada yoksa düğme hiç görünmez.
const URUN = 'no_ads', yerel = Capacitor.isNativePlatform(); let fiyat = null, sahip = false;
const oku = () => { try { return localStorage.getItem('no_ads') === '1'; } catch { return false; } }, yaz = v => { sahip = v; try { localStorage.setItem('no_ads', v ? '1' : '0'); } catch { /* yok */ } };
/** Bekleyen (nakit vb.) ödeme sayılmaz. */
export const gecerli = l => l.some(p => p.productIdentifier === URUN && String(p.purchaseState) === '1');
export const var_ = () => sahip, satilik = () => fiyat;
export async function denetle() { if (yerel) { try { yaz(gecerli((await NativePurchases.getPurchases({ productType: 'inapp' })).purchases)); } catch { /* çevrimdışı: son bilinen durum */ } } return sahip; }
export async function baslat() {
  if (!yerel) { if (location.hash === '#satis') fiyat = '$3.99'; return; }
  sahip = oku(); await denetle();
  try { fiyat = (await NativePurchases.getProducts({ productIdentifiers: [URUN], productType: 'inapp' })).products.find(p => p.identifier === URUN)?.priceString || null; } catch { /* ürün yok */ }
}
/** 'tamam' | 'bekliyor' | 'iptal' */
export async function satinAl() {
  if (!yerel) { sahip = true; return 'tamam'; }
  try { const p = await NativePurchases.purchaseProduct({ productIdentifier: URUN, productType: 'inapp' }); if (gecerli([p])) { yaz(true); return 'tamam'; } return await denetle() ? 'tamam' : 'bekliyor'; } catch { return await denetle() ? 'tamam' : 'iptal'; }
}
export async function geriYukle() { if (yerel) { try { await NativePurchases.restorePurchases(); } catch { /* aşağıda denetlenir */ } } return denetle(); }
