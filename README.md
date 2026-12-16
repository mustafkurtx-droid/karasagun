# KARASAGUN · Faz 1

**Eski Çarşı** 14 Kasım 1997’de geçer. Üç haftadır kayıp olan Aylin’in izini süren Kerem'in elinde bir adres notu ve bir kaset vardır.

WebGL 2 destekli masaüstü tarayıcıyla `KARASAGUN.html` dosyasını açın ve **Yeni oyun** seçeneğine tıklayın. İlk açılışta tarayıcı dokuları üretir. Sesler oyun başladığında yerel olarak sentezlenir. Kasetin sözleri zamanlanmış altyazılarla verilir.

## Kontroller

| Tuş | İşlev |
| --- | --- |
| W A S D veya ok tuşları | İleri yürü, yana adım at veya geri çekil |
| Sağ fareyi sürükle | Omuz kamerasını çevir |
| Sol tık | Serbest fare bakışını aç |
| Tekerlek | Kamera mesafesini değiştir |
| Shift + W | Koş |
| Tab | Envanteri, notları ve kasetçaları aç veya kapat |
| E | Yakındaki nesneyi incele veya bekçi masasında kayıt al |
| F / R | Feneri veya radyoyu aç ve kapat |
| Boşluk / Q | Yakın veya uzak hamle |
| Esc | Fare kilidini bırak, dosyayı kapat veya oyunu duraklat |
| H | Alt tuş şeridini göster veya gizle |

## Bölüm ve kayıt

Adres notu ve kaset dosyada hazırdır. Çarşıdaki telefon ve otomobil incelenebilir. Taş Han kemerinden geçince soldaki aydınlık bekçi masasına yaklaşın. **E** ile tek kayıt yuvasına yazılır ve nöbet defteri dosyaya eklenir. Aynı tarayıcıda ve aynı adreste **Kayıttan devam et** konumu, eşyaları, sağlık durumunu ve dünya durumunu geri getirir. Tarayıcı yerel depolamayı engellerse oyun bir uyarı gösterir.

Avludaki ses değişimini takip edin. Bölüm okul anahtarıyla sona erer. Çarşıya dönüp yeni durumu masada kaydedebilirsiniz.

## Geliştirme ve doğrulama

Node.js 24 ile sınandı. Temiz kurulumda proje kökünde `npm ci` ve `npx playwright install chromium` çalıştırın. Geliştirme sunucusu `npm run dev` ile açılır. Geliştirme sürümünde `/?test` adresi Faz 0 geçidini açar.

```sh
npx tsc --noEmit
npm run build
npx playwright test
```

Üretim derlemesi `dist/` klasörünü yeniler. Ardından `npm run portable` tek dosyalık kopyayı üretir. Çevrimdışı Playwright testi de bu kopyayı oluşturur. Ekran görüntüleri `artifacts/` altında, denetim sonuçları `PROGRESS_LOG.md` içindedir.

## Kerem’in karakter modeli

Jim Wing’in [90s Survival Horror Protagonist (PSX Style)](https://sketchfab.com/3d-models/90s-survival-horror-protagonist-psx-style-cb4302ee78264867ab1d77b2cb59eacd) modeli [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) lisanslıdır. Gönderilen dosyanın bir kopyası `src/assets/protagonist.glb` içinde yer alır.

`node scripts/kerem.mjs` modeli oyunun eksenlerine çevirir, kol pozunu düzeltir, 17 kemikli iskeleti ve ağırlıkları oluşturur, cekete koyu petrol rengi verir. Üretilen `src/assets/Kerem.glb` dosyası oyuna gömülür. Atkı, askı, toka, fener ve radyo ile hareket animasyonlarını oyun sırasında `PlayerKerem.ts` ekler. Görünümü [üç açıdan inceleyin](artifacts/kerem-psx.png).
