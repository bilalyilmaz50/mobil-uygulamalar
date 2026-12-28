import { Capacitor } from '@capacitor/core';
import { NativePurchases } from '@capgo/native-purchases';
// Play Console'daki ürünler: abonelik "pro_monthly" (temel plan "monthly") ve tek seferlik ürün "pro_lifetime".
// Ürünler mağazada yoksa liste boş gelir ve uygulama satın alma ekranını hiç göstermez.
export const AYLIK = 'pro_monthly', OMUR = 'pro_lifetime', PLAN = 'monthly';
const yerel = Capacitor.isNativePlatform(), SURE = 7 * 864e5; // çevrimdışıyken son doğrulama 7 gün geçerli
let urunler = [], pro = false;
const oku = () => { try { return +localStorage.getItem('pro') || 0; } catch { return 0; } };
const yaz = v => { try { localStorage.setItem('pro', v); } catch { /* yok */ } };
/** Satın alma kaydı geçerli mi? Bekleyen (nakit vb.) ödeme sayılmaz. */
export const gecerli = l => l.some(p => [AYLIK, OMUR].includes(p.productIdentifier) && String(p.purchaseState) === '1');
export const proMu = () => pro;
export const satilik = () => urunler;

export async function denetle() {
  if (!yerel) return pro;
  try {
    const [a, b] = await Promise.all(['subs', 'inapp'].map(productType => NativePurchases.getPurchases({ productType })));
    pro = gecerli([...a.purchases, ...b.purchases]); yaz(pro ? Date.now() : 0);
  } catch { pro = Date.now() - oku() < SURE; }
  return pro;
}
export async function baslat() {
  if (!yerel) { urunler = [{ id: AYLIK, fiyat: '$6.99' }, { id: OMUR, fiyat: '$14.99' }]; return; } // yalnız önizleme
  pro = Date.now() - oku() < SURE;
  await denetle();
  for (const [id, productType] of [[AYLIK, 'subs'], [OMUR, 'inapp']]) {
    try { const { products } = await NativePurchases.getProducts({ productIdentifiers: [id], productType }); const p = products.find(x => x.identifier === id || x.planIdentifier === PLAN) || products[0]; if (p) urunler.push({ id, fiyat: p.priceString }); } catch { /* ürün yok */ }
  }
}
/** 'tamam' | 'bekliyor' | 'iptal' */
export async function satinAl(id) {
  if (!yerel) { pro = true; return 'tamam'; }
  try {
    const p = await NativePurchases.purchaseProduct(id === AYLIK ? { productIdentifier: id, planIdentifier: PLAN, productType: 'subs' } : { productIdentifier: id, productType: 'inapp' });
    if (gecerli([p])) { pro = true; yaz(Date.now()); return 'tamam'; }
    return await denetle() ? 'tamam' : 'bekliyor';
  } catch { return await denetle() ? 'tamam' : 'iptal'; }
}
export async function geriYukle() { if (yerel) { try { await NativePurchases.restorePurchases(); } catch { /* aşağıda denetlenir */ } } return denetle(); }
export const yonet = () => NativePurchases.manageSubscriptions().catch(() => {});
