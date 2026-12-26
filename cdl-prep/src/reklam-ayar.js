// Gerçek birimler AdMob'da uygulama açılınca doldurulur. Boş oldukça her derleme Google'ın TEST birimlerini kullanır.
// Yayından önce android/app/src/main/res/values/strings.xml içindeki admob_app_id de gerçek kimlikle değişmelidir.
const GERCEK = { banner: '', gecis: '', odullu: '' };
const DENEME = {
  banner: 'ca-app-pub-3940256099942544/9214589741',
  gecis: 'ca-app-pub-3940256099942544/1033173712',
  odullu: 'ca-app-pub-3940256099942544/5224354917',
};
export const TEST = !__YAYIN__ || !GERCEK.banner;
export const BIRIM = TEST ? DENEME : GERCEK;
export const GECIS_ARALIK_MS = 3 * 60 * 1000; // iki tam ekran reklam arası en az süre
