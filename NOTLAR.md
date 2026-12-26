# Popeye Cube — notlar

Tür: klasik izometrik küp piramidi oyunu. Popeye 7 katlı piramitte çapraz zıplar, bastığı küpün üst yüzü hedef renge döner; tüm küpler hedef renge dönünce bölüm biter.

## Kurallar (js/config.js)
- Her 4 bölüm bir aşama: 1) tek basış 2) iki basış (ara renk) 3) tek basış + biten küpe basınca geri döner 4) iki basış + geri dönme.
- Düşmanlar: gülle (aşağı seker, değerse can gider), fıçı (en alta inince kırılır, içinden korsan çıkar; korsan Popeye'yi kovalar), martı (3. bölümden; bastığı küpü bir geri çevirir, yakalanınca +300), ıspanak kutusu (yakalanınca düşmanlar 4,5 sn donar, +100).
- Can simidi: piramidin kenarında; üstüne zıplayan Popeye tepeye taşınır. Korsan peşindeyse kenardan düşer (+500, diğer düşmanlar silinir). Kullanılmayan simit bölüm sonunda +50.
- Piramitten düşmek can götürür. 8000 puanda bir +1 can. Oyun bitince bir kez ödüllü reklamla devam (+1 can).
- Reklam: bölüm sonu geçiş reklamı (en az 100 sn arayla), devam için ödüllü reklam. Tarayıcıda reklam yok.

## AdMob (ana yayıncı hesabı pub-7983529419004158)
| Birim | Kimlik |
|---|---|
| Uygulama (Android) | ca-app-pub-7983529419004158~2210797458 |
| Geçiş | ca-app-pub-7983529419004158/6780597854 |
| Ödüllü | ca-app-pub-7983529419004158/4802824289 |
| Ödüllü geçiş | ca-app-pub-7983529419004158/4411942047 |
Ödüllü: oyun bitince devam (+1 can). Ödüllü hazır değilse ödüllü geçiş gösterilir. Geçiş: bölüm sonu.
AdMob'da uygulama "mağazada değil" olarak açıldı; Play'e çıkınca mağaza bağlanmalı ve app-ads.txt doğrulanmalı.

## Kontroller
- Dokunmatik: sol altta sol-üst / sol-alt, sağ altta sağ-üst / sağ-alt düğmeleri; sahnede Popeye'nin çevresine dokunmak da o yöne zıplatır. Basılı tutunca zıplamaya devam eder.
- Klavye: ←/Q/W sol-üst, ↑/E sağ-üst, ↓/A/Z/S sol-alt, →/D/C sağ-alt; O tam ekran; P/Esc duraklat.

## Sürüm geçmişi
- v0.02 (2026-12-26): tarayıcıda (raw.githack) ana ekranda kalma düzeltildi: test sunucusu görselleri başka kökenden verdiği için tuval kirleniyor, sahne açılmıyordu; sprite sayfaları artık CORS ile (`crossOrigin`) yükleniyor.
- v0.01 (2026-12-26): ilk sürüm. Görseller ChatGPT ile üretildi (Popeye sayfası, düşman/eşya sayfası, kapak manzarası); logo kodla.
