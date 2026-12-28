import { dogrula } from './dogrula.js';
const ANAHTAR = 'veri', ZAMAN = 'veri-denetim', ARALIK = 6 * 3600e3;

/** Pakete gömülü veri ile telefonda saklanan son veriden yeni olanı verir. */
export function yukle(gomulu) {
  try { const s = JSON.parse(localStorage.getItem(ANAHTAR)); if (s && s.surum > gomulu.surum && !dogrula(s).length) return s; } catch { /* kayıt yok */ }
  return gomulu;
}
/** Daha yeni ve GEÇERLİ veri varsa saklayıp döner, yoksa null. Asla hata fırlatmaz. */
export async function yenile(url, simdiki, getir = fetch) {
  try {
    if (Date.now() - (+localStorage.getItem(ZAMAN) || 0) < ARALIK) return null;
  } catch { /* depolama yok */ }
  try {
    const y = await getir(url, { cache: 'no-cache', signal: AbortSignal.timeout(15000) });
    if (!y.ok) return null;
    const v = await y.json();
    try { localStorage.setItem(ZAMAN, Date.now()); } catch { /* yok */ }
    if (!(v.surum > simdiki.surum)) return null;
    const hata = dogrula(v);
    if (hata.length) { console.warn('Yeni veri reddedildi', hata); return null; }
    try { localStorage.setItem(ANAHTAR, JSON.stringify(v)); } catch { /* yok */ }
    return v;
  } catch { return null; }
}
export const KOK = 'https://raw.githubusercontent.com/bilalyilmaz50/mobil-uygulamalar/main/veri/';
export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
