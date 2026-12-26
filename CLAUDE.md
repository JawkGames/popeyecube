# Popeye Cube

JawkGames/popeyecube, ana dal main. Klasik küp piramidi zıplama oyunu (izometrik, çapraz zıplama, küplerin rengini değiştirme), kahraman 1929 Popeye. Mobil (Android, yatay) oyun; tarayıcı sürümü yalnız test içindir.

- Her değişiklikte `js/config.js` `C.surum` artırılır; `index.html` içindeki `?v=` değerleri de aynı sürüme getirilir. NOTLAR.md sürüm geçmişi güncellenir.
- Sözdizimi denetimi: `for f in js/*.js js/lang/*.js scripts/*.js; do node --check $f; done`.
- Yapı: `js/config.js` (ayarlar, bölüm kuralı `stageSpec`, renkler `PALETTES`, `AD_CONFIG`), `js/game.js` (Phaser sahnesi: mantık + çizim), `js/art.js` (küp çizimi, arka plan, sprite sayfa tablosu `F`), `js/main.js` (menü, HUD, yükleme ekranı, ekran boyu), `js/input.js` (4 çapraz düğme, klavye, sahneye dokunma), `js/ads.js` (AdMob), `js/audio.js` (3 dokunuşlu ses düğmesi), `js/lang/*` (16 dil).
- Ekran: yükseklik 720 sabit, en ekran oranına göre 960..1720 (kenarda boşluk yok, gerilme yok).
- Görseller: kaynak sayfalar `assets/src/hero.png`, `assets/src/items.png` (ChatGPT, 4x3 saydam). `python3 tools/sprites.py` bunları `assets/sprites/` altına 256'lık hücrelere keser. Kapak `assets/sprites/cover.webp`.
- Android: `scripts/hazirla.js` (paket com.jawk.popeyecube), `.github/workflows/derle.yml` (elle ya da `mobil` dalı). AdMob kimlikleri yalnız `AD_CONFIG` içinde.
