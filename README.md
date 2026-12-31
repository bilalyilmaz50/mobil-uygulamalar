# Mobil uygulamalar

- `gunluk-hesap/` Günlük Hesap: maaş, kıdem ve ihbar, KDV, kredi (com.linkosgb.gunlukhesap)
- `myk-deneme/` Usta Sınav: MYK deneme sınavı (com.linkosgb.ustasinav)
- `cdl-prep/` Exit 80: ABD kamyon ve otobüs ehliyeti (CDL) bilgi sınavına hazırlık, İngilizce (com.linkosgb.cdlprep)
- `epa-prep/` Low Side: ABD EPA 608 sınavına hazırlık, İngilizce (com.linkosgb.epaprep)
- `fenora/` Fenora: mantık bulmacası, Türkçe ve İngilizce (com.linkosgb.fenora). Bölümler `node uret.mjs` ile üretilir; yayından sonra `src/bolumler.json` sırası değiştirilmez
- `veri/` uygulamaların internetten aldığı güncel rakamlar ve sorular. Kurallar: `GUNCELLEME.md`
- `magaza/` Play Store metinleri ve görseller, `docs/` gizlilik politikası

## APK alma
GitHub > Actions > Android > son çalışma > `...-deneme-apk`.

## Yayın öncesi
1. AdMob uygulamaları ve reklam birimleri oluşturuldu. AdMob > Gizlilik ve mesajlaşma bölümünde onay mesajını yayımlayın.
2. Mağaza paketi gerçek, deneme APK'sı test reklamlarını kullanır (`src/reklam-ayar.js`).
3. GitHub imzasız mağaza paketi (AAB) üretir. Paket, depo dışında saklanan yükleme anahtarıyla imzalanır. Anahtarı ve şifreyi depoya koymayın, yedekleyin.
4. Gizlilik politikasını yayımlayıp adresini Play Console'a girin.
5. Kapalı test: en az 12 test kullanıcısı, kesintisiz 14 gün.

Test sırasında kendi gerçek reklamlarınıza tıklamayın; AdMob hesabı kapatılabilir.

## Yerelde çalıştırma
Node 24: `cd gunluk-hesap && npm ci && npm test && npm run build`, sonra `www/index.html`.
