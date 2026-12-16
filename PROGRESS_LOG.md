# KARASAGUN — Faz İlerleme ve Denetim Kaydı (`PROGRESS_LOG`)

Bu dosya geliştirici ajan (ChatGPT) tarafından her faz sonunda güncellenir, Yönetmen/Denetmen ekip (Kullanıcı + Antigravity) tarafından onaylanır.

---

## Faz Durum Tablosu

| Faz | Kapsam | Geliştirici Durumu | Denetim Onayı | Notlar |
| :--- | :--- | :--- | :--- | :--- |
| **Faz 0** | Çekirdek motor, 2D AABB/A*, Canvas PBR doku fabrikası, organik geometri & mimari kit | `Tamamlandı` | `Bekliyor` | Taş Geçit, 6/6 test geçti. Kullanıcı Faz 1 için devam istedi. |
| **Faz 1** | Bölüm 1: Karasagun Girişi & Eski Çarşı (Toros, PTT, Taş Han, Abası, Web Audio, UI, IndexedDB) | `Tamamlandı` | `Bekliyor` | Eski Çarşı ve Kerem, 8/8 test geçti |
| **Faz 2** | Bölüm 2: Karasagun Yatılı Bölge Okulu (Avlu, Mahzen, Albıs, Küllü Çıngıraklı) | `Bekliyor` | `Bekliyor` | — |
| **Faz 3** | Bölüm 3: Eski Verem Dispanseri / Sağlık Ocağı (Röntgen, Akbuğa, 1974 dosyaları) | `Bekliyor` | `Bekliyor` | — |
| **Faz 4** | Bölüm 4: Tılsımlı Sarnıç & Eski Kale Kalıntısı (Öklid-dışı kapılar, Kara İye boss, finaller) | `Bekliyor` | `Bekliyor` | — |
| **Faz 5** | Performans profili, ışık/ses/çatışma cilası, tam E2E Playwright & masaüstü hazırlığı | `Bekliyor` | `Bekliyor` | — |

---

## Faz Tamamlama Şablonu (ChatGPT Her Faz Sonunda Dolduracak)

### [FAZ X] — Tamamlanma Raporu
- **Tarih / Saat:**
- **Eklenen / Değiştirilen Dosyalar:**
- **Öz-Denetim Kontrolü (`GORSEL_VE_YAPIM_KURALLARI.md`):**
  - [ ] Karakterler/yaratıklar organik (`LatheGeometry` / `TubeGeometry` / FBM vertex noise / hiyerarşik `THREE.Group`); kutu/vektör yok.
  - [ ] Odalar ve sokaklar katmanlı mimariye sahip (süpürgelik, kiriş, 3D çerçeve, kablo/boru, moloz/nem); boş kutu oda yok.
  - [ ] Tüm yüzeyler `Canvas API` multi-channel PBR (`map`, `bumpMap`, `roughnessMap`) kullanıyor; `MeshBasicMaterial`/flat renk yok.
  - [ ] `npx tsc --noEmit` hatasız geçti.
  - [ ] `npm run build` hatasız geçti.
  - [ ] `npx playwright test` geçti ve ekran görüntüleri (`artifacts/phaseX*.png`) üretildi.
- **Yönetmen Denetim Notu (Antigravity / Kullanıcı):** `Bekliyor`

---

### [FAZ 0] — Taş Geçit teslimi

**12 Aralık 2026, 17.43 (İstanbul)**

Kerem üç kemerin altından yürüyerek kızıl damgaya ulaşır. E ile yakındaki damgayı ve kapıları inceler. C omuz kamerasına geçer. Hamle bu aşamada yalnızca animasyondur.

**Eklenen dosyalar ve geliştirici denetimi**

- [x] src/core, src/physics, src/ai ve src/main.ts içinde WebGL 2, ACES, PCFSoft gölge, olaylar, durum kontratları, iki kamera, kayan AABB, görüş ışını ve ağırlıklı A* hazır.
- [x] src/entities/PlayerKerem.ts ve portrait.ts içinde eklem zinciri, yüz profili, katmanlı yağmurluk, telsiz, fener, asimetrik yürüyüş, koşu, seğirme ve hamle çalışıyor. Modelde Lathe, Tube, FBM ve yırtık kumaş yüzeyleri kullanıldı.
- [x] src/textures ve src/world içinde dört kanallı Canvas PBR dokuları, mimari kit ve fenerin siste saçılması hazır. Ana yüzeyler 1024², diğerleri en az 512².
- [x] Kemer taşları, süpürgelik, kiriş, girintili pencere ve kapılar, sarkan kablolar, borular, radyatör, kırık armatür, bank, moloz ve ıslak taşlar incelendi.
- [x] src/data/levels.json, index.html, src/style.css, npm, TypeScript, Vite ve Playwright ayarları, tests, scripts/portable.mjs ve README.md eklendi.
- [x] npx tsc --noEmit hatasız. npm run build başarılı. npm audit sıfır bulgu.
- [x] npx playwright test ile Chromium üzerinde 6 test 22,5 saniyede geçti. A*, AABB, ışın, gürültü, oynanış ve çevrimdışı tek dosya denendi. Konsol ve sayfa hatası görülmedi.
- [x] [Giriş](artifacts/phase0.png), [omuz](artifacts/phase0-omuz.png), [kemer](artifacts/phase0-kemer.png), [damga](artifacts/phase0-damga.png) ve [Kerem](artifacts/phase0-kerem.png) görüntüleri alındı. Kamera konumu, yüz ve temas gölgeleri görsel inceleme sonrası düzeltildi.

1366×768 boyutundaki açılış sahnesinde 100 çizim çağrısı, 108.440 üçgen, 100 geometri ve 61 doku ölçüldü. Sürekli 60 FPS doğrulanmadı. Bölümler arası performans testi Faz 5 kapsamındadır.

**Denetim onayı bekleniyor.** Faz 1 henüz başlamadı.
Faz 0 kamera güncellemesi — Yakın omuz açısı sabitlendi. C ile geçiş ve otomatik açı değişimleri kaldırıldı. Hareket ve geri dönüşte kamera yönü test edildi.
Faz 0 kontrol güncellemesi — Sağ fareyle omuz kamerası ayarlanıyor. Kerem geri adımda yönünü koruyor ve fareyle bakışa yumuşak dönüyor. Derleme ve altı Playwright testi geçti.

---

### [FAZ 1] — Eski Çarşı

**12 Aralık 2026 · İstanbul**

Kullanıcının devam talebiyle Faz 0'dan Faz 1'e geçildi. Geliştirici doğrulaması tamamlandı. Bölüm, Yatılı Bölge Okulu anahtarının bulunmasıyla sona eriyor.

- [x] **Çarşı ve Taş Han.** `src/world/zones/` dizininde altı esnaf cephesi, Toros, PTT kulübesi, sağlık ocağı tabelası, hoparlör, revaklar ve bekçi masası oluşturuldu. Kaldırım ve su birikintileri aynı taş dizisini izliyor. Taşların yüzey kanalları Canvas ile üretildi. Avlu revaklarının altında açık görünen zemin uzatıldı.
- [x] **Dünya geçişi.** `RealmManager.ts` ile `AtmosphereFX.ts` sisi, külü, ışığı, paslı ızgaraları ve kızıl damgaları değiştiriyor. Avludan geçince Al-Karang başlıyor. Kapıdaki damga Ak-Yaruk'a dönüşü sağlıyor.
- [x] **Karakter ve takip.** `EnemyBase.ts` ile `Abasi.ts` tek kollu Abası'nın eklemlerini, kaburgalarını, yırtık kumaşını, aksak yürüyüşünü, A* takibini ve hasar tepkisini yönetiyor. `PlayerKerem.ts` ve `CameraRig.ts` omuz bakışı, tekerlek yakınlaştırması ve geri adımla birlikte sınandı.
- [x] **Dosya, ses ve kayıt.** `src/ui/`, `src/audio/`, `src/save/`, `src/game/` ve `src/data/` içinde adres notu, Aylin'in kaseti, nöbet defteri, radyo, yüzeye göre adımlar, geçiş sesleri ve tek yuvalı IndexedDB kaydı yer alıyor. Kasette yerel bant sentezi ve Türkçe altyazılar kullanıldı.
- [x] **Derleme.** `npx tsc --noEmit` ve `npm run build` hatasız geçti.
- [x] **Tarayıcı.** `npx playwright test` ile Chromium'da 7 test geçti. Kayıttan dönüşte konum ve adres notunun okunma durumu doğrulandı. İlk bölüm testi iki dünya geçişini, yakın ve uzak hamleleri, hasarı, duraklatmayı ve anahtarın envantere eklenmesini kapsıyor. Çevrimdışı test tek HTML dosyasını ağ kapalıyken açtı. Testlerde sayfa veya konsol hatası görülmedi.

[Giriş](artifacts/phase1-menu.png) · [Çarşı](artifacts/phase1.png) · [Kaset](artifacts/phase1-kaset.png) · [Taş Han](artifacts/phase1-han.png) · [Bekçi masası](artifacts/phase1-defter.png) · [Abası](artifacts/phase1-abasi.png) · [Bölüm sonu](artifacts/phase1-son.png)

**Denetim onayı bekleniyor.** Faz 2 için kullanıcı onayı gerekli.

### Faz 1 · Kerem’in PSX modeli · 12 Aralık 2026

Kullanıcının gönderdiği Jim Wing modelinden 17 kemikli yeni Kerem oluşturuldu. Koyu petrol tonlu ceket, kızıl atkı, tokalı askı, radyo ve göğüs feneri kullanıldı. Kaynak ve lisans bilgileri README ile oyun içindeki Kontroller bölümünde yer alıyor. Yürüme, koşma, geri adım, yana hareket ve hamleler mevcut kamera düzeniyle çalışıyor.

Üretim derlemesi ve 8 tarayıcı/birim testi geçti. Yeni test eklem ağırlıklarını, boyu, koşu ve geri adım sırasında ayak hareketini ve gövde yönünü doğruluyor. Çevrimdışı tek dosya testi de geçti.

[Üç açıdan Kerem](artifacts/kerem-psx.png) · [Çarşıdaki görünüm](artifacts/phase1.png)

Faz 2 başlatılmadı. Kullanıcı onayı bekleniyor.
