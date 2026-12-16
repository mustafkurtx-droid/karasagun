# KARASAGUN — ChatGPT (GPT Astra 6.3) Görev Brifingi ve Faz Planı

> **ChatGPT'ye Doğrudan Not:**  
> Merhaba. Bu klasörde geliştirilen **KARASAGUN** üç boyutlu psikolojik korku oyununun tüm fazlarını (Faz 0 → Faz 5) **sırasıyla, eksiksiz ve çalışır durumda** sen kodlayacaksın.  
> Bizim ekibimiz (Kullanıcı + Antigravity Yönetmen/Denetmen) her fazın sonunda çıktılarını inceleyecek; **kutu/vektörel karakter veya boş kutu oda görürsek o fazı reddedip geri göndereceğiz.**  
>  
> **Başlamadan önce ZORUNLU okuma sıran:**
> 1. `GORSEL_VE_YAPIM_KURALLARI.md` (Bağlayıcı görsel, organik model, PBR doku, mimari ve ses anayasası)
> 2. Bu dosya (`CHATGPT_GOREV_VE_FAZLAR.md`)
> 3. `PROGRESS_LOG.md` (Hangi fazda kalındığını gör ve her faz bitiminde mutlaka güncelle)

---

## 1. Çalışma Protokolün (Kurallar)

1. **Sıralı İlerleme:** Faz 0'dan başla, bir faz tamamen yeşile dönmeden (TypeScript hatasız, production build hatasız, Playwright testi yeşil, görsel kurallar sağlanmış) bir sonraki faza geçme.
2. **Sıfır Harici Ücretli Bağımlılık:** Hiçbir harici API anahtarı, `.glb`, `.mp3` veya internet URL'i ekleme. Her şey **Three.js + WebGL2 + TypeScript + Canvas API PBR + Web Audio API + JSON + IndexedDB + Vite** ile yerel çalışacak.
3. **Kısayol Yok / Placeholder Yok:** "Sonra düzeltiriz" diyerek kutu düşman veya düz renkli duvar bırakma. `GORSEL_VE_YAPIM_KURALLARI.md` içindeki organik geometri (`LatheGeometry`, `TubeGeometry`, FBM vertex noise, hiyerarşik `THREE.Group`) ve 4 katmanlı Canvas PBR doku kurallarını **ilk fazdan itibaren** uygula.
4. **Kendi Kendini Doğrula:** Her faz sonunda şu kontrolleri çalıştırıp çıktısını `PROGRESS_LOG.md` dosyasına yaz:
   - `npx tsc --noEmit`
   - `npm run build`
   - `npx playwright test` (ve ürettiğin ekran görüntülerini kontrol et)

---

## 2. Oyun Özeti, Hikâye ve İki Dünya Çekirdeği

- **Dönem & Mekân:** Kasım 1997, haritalarda "eski baraj/sis havzası" diye geçen, Anadolu ile Trakya/Balkan sınır dokusunu birleştiren unutulmuş **Karasagun** kasabası.
- **Protagonist:** **Kerem (34)** — eski adli arşiv görevlisi / polis memuru.
- **Kırılma Noktası:** Folklor ve yerel tarih araştırmacısı kız kardeşi **Aylin**, 1970'lerde aniden boşaltılan Karasagun'daki yatılı okul ve taş sarnıç kayıtlarını incelerken 3 haftadır kayıptır. Kerem'in elindeki tek iz: cızırtılı bir kaset kaydı ve kasaba girişindeki sağlık ocağı adresi.
- **Gerçek Sır:** Evliya Çelebi'nin *Seyahatnâme*'de "tılsımlı ve tekinsiz" dediği kale yerleşiminin altında kadim bir yeraltı kültü vardır. **1974'te** kasabanın ileri gelenleri (müteahhit, kaymakam, eski dispanser başhekimi — kirli yerel iktidar ağı) yeraltındaki **Kara İye / Erlik** inancını çarpıtarak bir kurban ayini yapar. Ayinden sağ çıkıp akıl sağlığını yitiren ve dispansere kapatılan çocuğun bilinci kadim karanlıkla birleşir; kasabaya giren herkes kendi suçluluk duygusuyla bu kolektif kâbusa çekilir.
- **İki Dünya (Emel Esin *Yaruk/Karang* & Yaşar Kalafat *Ak/Kara/Al*):**
  - **Ak-Yaruk (Sisli Dünya):** Kirli beyaz, küllü gri, soluk hardal, pas yeşili; 6–8 m görüş mesafeli `FogExp2`, havada süzülen kül/kar parçacıkları; terk edilmiş 90'lar kasabası.
  - **Al-Karang (Öteki Dünya):** Zifiri siyah, yanık kızıl (**Al**), pas kahvesi, küflü bakır; mutlak karanlık (yalnızca Kerem'in titrek el feneri); kemerli taş dehlizler, paslı demir ızgara zeminler, duvarlara kazınmış kızıl Türk damgaları.
  - **Geçiş Tetikleyicisi:** Paslı minare/belediye hoparlöründen gelen bozuk kaset yankılı **sela-statik uğultusu** ve derinden vuran **şaman davulu** ritmi.
- **Oynanış Dengesi (Silent Hill 1 Tarzı):**
  - Yakın dövüş (paslı demir boru) + çok kısıtlı mermili eski polis tabancası (9mm, nadir mermi kutuları) + el feneri aç/kapa (pil/dikkat gerilimi) + mesafe sensörlü el radyosu + bulmacalar + not/kaset inceleme.

---

## 3. Zorunlu Klasör Mimarisi ve Temel Kontratlar

Proje kökü: `C:\Users\musta\.gemini\antigravity\scratch\karasagun`

```text
karasagun/
├─ index.html
├─ package.json
├─ tsconfig.json
├─ vite.config.ts
├─ playwright.config.ts
├─ src/
│  ├─ main.ts
│  ├─ core/
│  │  ├─ Engine.ts          # WebGL2 renderer (ACESFilmic, PCFSoftShadowMap), delta loop, dispose
│  │  ├─ EventBus.ts        # Tipli olay veri yolu (realmShift, radioProximity, pickup, damage...)
│  │  ├─ GameState.ts       # Dünya durumu (ak-yaruk | al-karang), envanter, notlar, kasetler, bayraklar
│  │  └─ CameraRig.ts       # Yarı-sabit daralan koridor kameraları + sokak yakın takip geçişi
│  ├─ physics/
│  │  ├─ GridCollision.ts   # 2D Grid + AABB kaydırmalı duvar/engel çarpışması
│  │  └─ RaycastInteract.ts # Bakış/mesafe tabanlı kapı, not, kaset, eşya ve düşman hedefleme
│  ├─ ai/
│  │  └─ AStarGrid.ts       # 2D Grid A* yol bulma (kilitli kapı / engel maliyetli)
│  ├─ textures/
│  │  ├─ noise.ts           # Deterministik PRNG, 2D Perlin/Simplex/FBM ve Voronoi yardımcıları
│  │  └─ pbrFactory.ts      # Canvas API 4 katmanlı map + bumpMap + roughnessMap + alphaMap üretici
│  ├─ world/
│  │  ├─ organicGeo.ts      # Lathe, Tube(CatmullRom), Extrude, FBM vertex deformasyon yardımcıları
│  │  ├─ architectureKit.ts # Süpürgelik, kiriş, 3D kapı/pencere nişi, Osmanlı kemeri, kablo/boru
│  │  ├─ zones/
│  │  │  ├─ Zone1Carsi.ts    # Giriş, Renault 12 Toros, PTT kulübesi, kepenkler, Taş Han
│  │  │  ├─ Zone2Okul.ts     # Yatılı Bölge Okulu, Atatürk büstlü avlu, kömürlük -> taş mahzen
│  │  │  ├─ Zone3Dispanser.ts# Verem Dispanseri, paravan, röntgen kutuları, Akbuğa duvarları
│  │  │  └─ Zone4Sarnic.ts   # Tılsımlı Sarnıç, hamam kubbesi, öklid-dışı kapılar, Kale kalıntısı
│  │  └─ RealmManager.ts    # Ak-Yaruk <-> Al-Karang canlı doku, ışık, sis ve mimari dönüşümü
│  ├─ entities/
│  │  ├─ PlayerKerem.ts     # Organik Kerem modeli, hiyerarşik yürüme/saldırı/fener, kontroller
│  │  ├─ EnemyBase.ts       # Ortak HP, algı, A* takip, saldırı ve titreme durum makinesi
│  │  ├─ Abasi.ts           # Tek kollu/ters eklemli kül tenli düşman
│  │  ├─ Albis.ts           # Kızıl Al kumaşlı psikolojik tehdit (fener titretme + Yug ağıt)
│  │  ├─ KulluCingirakli.ts # Tavan/mazgaldan sızan çok segmentli sürünen yaratık
│  │  └─ KaraIye.ts         # Kale muhafızı zırhlı + çevgen/kancalı ana boss
│  ├─ vfx/
│  │  └─ AtmosphereFX.ts    # Süzülen kül/kar parçacıkları, hamam/röntgen ışık konisi, damga parıltısı
│  ├─ audio/
│  │  ├─ AudioEngine.ts     # Web Audio context kilidi açma, master bus, reverb/convolver sentezi
│  │  ├─ RadioSynth.ts      # Yakınlık tabanlı statik + Albıs Yug ağıt bozulması
│  │  └─ SoundEffects.ts    # Sela-statik + şaman davulu, yüzey bazlı ayak sesi, kapı, silah, kaset
│  ├─ ui/
│  │  ├─ HudOverlay.ts      # Minimal 90'lar fener/radyo/sağlık durumu + CSS film grain/vignette
│  │  ├─ DossierMenu.ts     # 1997 adli dosya envanteri, kaset çalar ve belge okuyucu
│  │  └─ TitleAndEnd.ts     # Başlangıç, duraklatma, ölüm ve çoklu final ekranları
│  ├─ data/
│  │  ├─ loreDocuments.json # Tüm Türkçe notlar, 1974 dosyaları, Evliya Çelebi alıntıları, kaset metinleri
│  │  └─ levels.json        # Bölge gridleri, kamera tetikleyicileri, kapı bağlantıları, düşman yerleşimi
│  ├─ save/
│  │  └─ SaveSystem.ts      # IndexedDB kayıt/yükleme (kaset/arşiv masası kayıt noktaları)
│  └─ game/
│     └─ KarasagunGame.ts   # Tüm sistemlerin orkestrasyonu ve bölüm geçişleri
└─ tests/
   ├─ phase1.spec.ts
   ├─ phase2.spec.ts
   ├─ phase3.spec.ts
   └─ phase4-e2e.spec.ts
```

### Temel TypeScript Arayüz Kontratları
- `type WorldRealm = 'ak-yaruk' | 'al-karang';`
- `type ZoneId = 'carsi' | 'okul' | 'dispanser' | 'sarnic';`
- `interface Interactable { id: string; position: THREE.Vector3; label: string; requiredItem?: string; onInteract(state: GameState): void; }`
- `interface SaveSlotData { slotId: string; timestamp: number; zone: ZoneId; realm: WorldRealm; playerPos: [number, number, number]; health: number; ammo: number; inventory: string[]; readDocs: string[]; flags: Record<string, boolean | number | string>; }`

---

## 4. Aşamalı Üretim Fazları (Faz 0 → Faz 5)

### FAZ 0 — Çekirdek Motor, Organik & PBR Altyapısı (Temel İskelet)
**Hedef:** Kutu/vektör tuzağını en baştan engelleyecek temel üretim araçlarını ve oyun motorunu kurmak.
- [ ] Vite + strict TypeScript (`"strict": true`) + `three` + `@types/three` + `@playwright/test` kurulumunu yap.
- [ ] `src/textures/noise.ts` ve `src/textures/pbrFactory.ts` modüllerini yaz: Deterministik FBM/Voronoi gürültü ve en az `512×512` (ana yüzeyler `1024×1024`) **4 katmanlı** `map + bumpMap + roughnessMap + alphaMap` üreticileri (nemli sıva, ıslak arnavut taşı, paslı demir, yeşil okul yağlı boyası, kızıl Türk damgalı sarnıç taşı).
- [ ] `src/world/organicGeo.ts` modülünü yaz: `LatheGeometry` profil oluşturucu, `CatmullRomCurve3` tüp eğrisi, FBM vertex deformasyonu (`computeVertexNormals()` ile) ve yırtık kumaş şeridi oluşturucu.
- [ ] `src/world/architectureKit.ts` modülünü yaz: Süpürgelikli/kirişli duvar modülleri, gerçek 3D derinlikli kapı/pencere kasaları, Osmanlı taş kemeri (`ExtrudeGeometry`) ve sarkan kablo/boru üreticileri.
- [ ] `src/core/Engine.ts`, `EventBus.ts`, `GameState.ts`, `CameraRig.ts`, `src/physics/GridCollision.ts`, `RaycastInteract.ts`, `src/ai/AStarGrid.ts` ve `src/entities/PlayerKerem.ts` (organik Kerem + fener `SpotLight` + yürüyüş/saldırı) iskeletini kur.
- **Doğrulama:** `npx tsc --noEmit` ve `npm run build` sıfır hata; tarayıcıda Kerem'in fenerli organik silueti ve örnek bir PBR kemerli koridor test sahnesi görüntülenebilir olmalı.

### FAZ 1 — Dikey Kesit: Bölüm 1 (Karasagun Girişi & Eski Çarşı)
**Hedef:** Oyunun tüm temel döngüsünü barındıran, oynanabilir, kaydedilebilir ve **Ak-Yaruk ↔ Al-Karang** geçişi yapan tam 1. Bölüm.
- [ ] **Mekân (`Zone1Carsi.ts`):** Sisli (`FogExp2`, 6–8 m görüş) arnavut kaldırımlı sokak, havada süzülen kül parçacıkları (`AtmosphereFX.ts`), çok parçalı sculpted **Renault 12 / Toros**, kırık camlı & sarkan ahizeli **PTT telefon kulübesi**, yarı inik oluklu kepenkli esnaf dükkânları, yıkık kemerli **Taş Han** avlusu ve girişteki **Sağlık Ocağı adres tabelası**.
- [ ] **Düşman (`Abasi.ts`):** Organik tek kollu / ters bükümlü eklemli, kül tenli **Abası**; A* ile takip, düzensiz aksak yürüyüş + ani boyun/omuz titremesi, yakın dövüş borusu / tabanca hasar tepkisi.
- [ ] **İlk Dünya Geçişi (`RealmManager.ts`):** Taş Han avlusunda paslı hoparlörden bozuk kaset yankılı **sela-statik + şaman davulu** çaldığında sahnenin **Al-Karang** (zifiri karanlık, kızıl damgalı kemerler, paslı demir ızgaralar) formuna geçmesi.
- [ ] **Ses (`AudioEngine.ts`, `RadioSynth.ts`, `SoundEffects.ts`):** İlk kullanıcı tıklamasında Web Audio kilidi açma; düşman mesafesine duyarlı cızırtılı el radyosu, rüzgâr/kül uğultusu, yüzey bazlı adım sesi, fener tıkırtısı, ilk Aylin kaset kaydı sentezi (cızırtılı bant tonu + metin alt yazısı).
- [ ] **Arayüz & Kayıt (`HudOverlay.ts`, `DossierMenu.ts`, `TitleAndEnd.ts`, `SaveSystem.ts`):** 1997 adli dosya tasarımlı envanter, Aylin'in kaseti + adres notu okuyucu, CSS film grain + vignette, **IndexedDB** kayıt/yükleme noktası (Taş Han bekçi masası).
- [ ] **Playwright Testi (`tests/phase1.spec.ts`):** Başlat → hareket et → not/kaset oku → fener aç/kapa → envanter aç → kaydet ve yenileyip yükle → ekran görüntüsü al (`artifacts/phase1.png`).
- **Doğrulama:** Sıfır konsol hatası, `tsc` + `build` + `phase1.spec.ts` yeşil, ekran görüntüsü `GORSEL_VE_YAPIM_KURALLARI.md` ile uyumlu (kutu karakter ve boş kutu oda yok).

### FAZ 2 — Bölüm 2: Karasagun Yatılı Bölge Okulu (Midwich Muadili)
**Hedef:** Kapalı mekân gerilimi, iki yeni düşman arketipi ve 1974 okul-mahzen bağlantısı.
- [ ] **Mekân (`Zone2Okul.ts`):** İki tonlu kirli yeşil yağlı boyalı koridorlar, soğuk mozaik zeminler, döküm kömür sobaları + boruları, devrilmiş sıralı sınıflar, çatlak kaideli **Atatürk büstlü ıssız avlu**, kömürlükte çöken duvardan inilen 17. yy **Osmanlı taş mahzeni**.
- [ ] **Düşmanlar (`Albis.ts`, `KulluCingirakli.ts`):**
  - **Albıs / Al Karısı:** Yırtık kızıl (`Al`) kumaş şeritli, piksel/leke erimeli yüzlü figür; yaklaştığında **Kerem'in fenerini titretir** ve **radyoyu boğuk kadın ağıtlarına (Yug) çevirir.**
  - **Küllü Çıngıraklı:** Tavan/mazgallardan sızan çok segmentli sürünen gölge yaratık.
- [ ] **Bulmaca & Hikâye (`loreDocuments.json`):** 1974 öğrenci yoklama defteri (eksik isimler ve mühürlü tarih), kazan dairesi vana/anahtar bulmacası, mahzendeki ilk kurban ayini izleri ve Dispanser kapısı anahtarı.
- [ ] **Playwright Testi (`tests/phase2.spec.ts`):** Çarşıdan Okul'a geçiş, Albıs yakınlaşmasında fener/radyo tepkisi, mahzen inişi ve ekran görüntüsü doğrulaması.

### FAZ 3 — Bölüm 3: Eski Verem Dispanseri / Sağlık Ocağı (Alchemilla Muadili)
**Hedef:** 1974 kirli yerel iktidar ağının (müteahhit, kaymakam, başhekim) ifşası ve psikolojik gerilimin zirvesi.
- [ ] **Mekân (`Zone3Dispanser.ts`):** Kırık ve dökük beyaz fayans duvarlar, kıvrımlı yeşil bez paravanlar, titreyen mavi-beyaz **röntgen ışık kutuları**, paslı sedyeler, duvarlarda **Akbuğa (beyaz yılan)** mitolojik tıp simgesiyle çarpıtılmış hasta çizimleri.
- [ ] **Bulmaca & Belgeler:** Röntgen filmlerini ışıklı panoya yerleştirip oda şifresini çözme; başhekim, kaymakam ve müteahhidin 1974 gizli protokollerini ve o ayinden sağ kurtulup dispansere kapatılan çocuğun dosyasını bulma; Aylin'in 2. kaset kaydı.
- [ ] **Al-Karang Tuzak Sekansı:** Dispanser bodrumunda ani sela-statik + şaman davulu tetiklenmesiyle koridorların paslı ızgaralara ve kızıl damgalara dönüşmesi, Albıs + Abası kuşatması.
- [ ] **Playwright Testi (`tests/phase3.spec.ts`):** Dispansere giriş, röntgen bulmacası, dosya okuma, Al-Karang geçişi ve ekran görüntüsü doğrulaması.

### FAZ 4 — Bölüm 4: Tılsımlı Sarnıç ve Eski Kale Kalıntısı (Nowhere / Final)
**Hedef:** Öklid-dışı mekân kırılması, Kara İye boss savaşı ve çoklu final.
- [ ] **Mekân (`Zone4Sarnic.ts`):** Su damlayan kemerli taş sarnıçlar, dipteki karanlık su üzerinde paslı demir ızgara köprüler, eski **hamam kubbesinden** süzülen tozlu hacimsel ışık sütunu.
- [ ] **Öklid-Dışı Kapı Labirenti:** Aynı kapıdan geçildiğinde arkadaki bağlantının dinamik olarak değişmesi (1974 Dispanser koridoru ↔ 1997 Okul avlusu ↔ 17. yy Kale mahzeni; Evliya Çelebi'nin notlarına ve Lovecraftvari mekân kırılmasına uygun).
- [ ] **Ana Takipçi / Boss (`KaraIye.ts`):** Paslı Osmanlı kale zırhı + yeraltı çamuru kaynaşmış ağır gövdeli, kırık **çevgen**/demir kancalı Kara İye boss karşılaşması. Mühür bozma / yüzleşme mekaniği.
- [ ] **Çoklu Final (`TitleAndEnd.ts`):** Toplanan 1974 kanıt belgelerine, Aylin kasetlerine ve son seçime göre en az **2–3 farklı Türkçe final** (Örn: *Mühürlü Gerçek*, *Kül Havzası*, *Karanlığa İniş*).
- [ ] **Playwright Testi (`tests/phase4-e2e.spec.ts`):** Öklid-dışı kapı döngüsü, Kara İye karşılaşması, final ekranı doğrulaması.

### FAZ 5 — Performans, Ses/Işık Cilası, Kapsamlı E2E ve Masaüstü Hazırlığı
**Hedef:** Oyunu baştan sona akıcı, hatasız ve paketlenebilir sürüme getirmek.
- [ ] Draw call, üçgen sayısı, doku belleği (`renderer.info`) denetimi; tekrarlayan eşyalar için `InstancedMesh` optimizasyonu; bölüm geçişlerinde sıfır bellek sızıntısı (`dispose()`).
- [ ] Çatışma, mermi kıtlığı, radyo gerilimi ve kamera açılarının baştan sona dengelenmesi; ses seviyesi ve altyazı ayarları menüsü.
- [ ] Tüm bölümleri kapsayan tam Playwright E2E testi ve her bölümden (`Ak-Yaruk` ve `Al-Karang`) temiz ekran görüntüleri.
- [ ] Statik build (`npm run build`) doğrulaması ve istenirse Tauri/Electron sarımı için temel rehber/konfigürasyon (`README_DESKTOP.md` veya `package.json` betikleri).

---

## 5. Başlangıç Komutu (Referans)

Faz 0'a geçerken şu kurulumla başla:
```bash
npm create vite@latest . -- --template vanilla-ts
npm install three
npm install -D @types/three @playwright/test typescript
npx playwright install chromium
```
Her faz bittiğinde `PROGRESS_LOG.md` dosyasını güncellemeden bir sonraki faza geçme.
