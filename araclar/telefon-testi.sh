#!/bin/bash
# Deneme APK'larını sanal telefona kurar, açar, ekran görüntüsü alır.
mkdir -p sonuc; hata=0
BT=$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -1)
for u in gunluk-hesap:gunlukhesap myk-deneme:ustasinav cdl-prep:cdlprep epa-prep:epaprep fenora:fenora; do
  d=${u%%:*}; p=com.linkosgb.${u##*:}.deneme; f=$(ls apk/$d-deneme-apk/*.apk)
  { "$BT/aapt2" dump badging "$f" | grep -E "^package|dkVersion|testOnly|native-code"; "$BT/apksigner" verify --verbose "$f"; } > sonuc/$d-apk.txt 2>&1
  adb logcat -c
  adb install -r "$f" > sonuc/$d-kurulum.txt 2>&1 || hata=1
  adb shell am start -W -n $p/${p%.deneme}.MainActivity > sonuc/$d-acilis.txt 2>&1
  sleep 45
  adb shell pidof $p >> sonuc/$d-acilis.txt || { echo "UYGULAMA KAPANDI" >> sonuc/$d-acilis.txt; hata=1; }
  adb exec-out screencap -p > sonuc/$d.png
  adb logcat -d | grep -E "FATAL|AndroidRuntime|Capacitor|Ads *:|INSTALL_" | tail -80 > sonuc/$d-log.txt
  adb shell am force-stop $p
done
cat sonuc/*-kurulum.txt sonuc/*-acilis.txt
exit $hata
