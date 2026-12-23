# Mobil uygulamalar

- `gunluk-hesap/` Günlük Hesap: maaş, kıdem ve ihbar, KDV, kredi (com.linkosgb.gunlukhesap)
- `myk-deneme/` Usta Sınav: MYK deneme sınavı (com.linkosgb.ustasinav)
- `veri/` uygulamaların internetten aldığı güncel rakamlar ve sorular. Kurallar: `GUNCELLEME.md`
- `magaza/` Play Store metinleri ve görseller, `gizlilik/` gizlilik politikası

## APK alma
GitHub > Actions > Android > son çalışma > `...-deneme-apk`.

## Yayın öncesi
1. AdMob'da iki Android uygulaması açın; her birinde Banner, Geçiş ve (yalnız Usta Sınav) Ödüllü birim oluşturun. AdMob > Gizlilik ve mesajlaşma bölümünde onay mesajını yayımlayın.
2. `src/reklam-ayar.js` içindeki birim kimliklerini yazıp `TEST = false` yapın; `android/app/src/main/res/values/strings.xml` içinde `admob_app_id` değerini değiştirin.
3. İmza anahtarı oluşturup GitHub > Settings > Secrets > Actions altına ekleyin: `IMZA_B64`, `IMZA_SIFRE`, `IMZA_AD`. Anahtarı ve şifreyi depoya koymayın, yedekleyin.
4. Gizlilik politikasını yayımlayıp adresini Play Console'a girin.
5. Kapalı test: en az 12 test kullanıcısı, kesintisiz 14 gün.

Test sırasında kendi gerçek reklamlarınıza tıklamayın; AdMob hesabı kapatılabilir.

## Yerelde çalıştırma
Node 24: `cd gunluk-hesap && npm ci && npm test && npm run build`, sonra `www/index.html`.
