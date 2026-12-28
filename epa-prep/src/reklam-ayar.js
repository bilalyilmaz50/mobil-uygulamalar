// YAYIN=1 ile derlenen mağaza paketi gerçek reklam birimlerini, diğer bütün derlemeler Google'ın TEST birimlerini kullanır.
// Uygulama kimliği (~): android/app/src/main/res/values/strings.xml (gerçek), android/app/src/debug/res/values/strings.xml (test).
const GERCEK = {
  banner: 'ca-app-pub-3818496549830386/8057928610',
  gecis: 'ca-app-pub-3818496549830386/1819823323',
  odullu: 'ca-app-pub-3818496549830386/2993780520',
};
const DENEME = {
  banner: 'ca-app-pub-3940256099942544/9214589741',
  gecis: 'ca-app-pub-3940256099942544/1033173712',
  odullu: 'ca-app-pub-3940256099942544/5224354917',
};
export const TEST = !__YAYIN__;
export const BIRIM = TEST ? DENEME : GERCEK;
export const GECIS_ARALIK_MS = 3 * 60 * 1000; // iki tam ekran reklam arası en az süre
