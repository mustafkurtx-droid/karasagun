# KARASAGUN — Görsel, Mimari ve Yapım Kuralları (Anayasa)

> **Bu belge tüm üretici ajanlar (ChatGPT / GPT Astra 6.3 dahil) ve denetim ekibi için bağlayıcıdır.**  
> Buradaki kurallardan herhangi birinin ihlali durumunda ilgili faz **reddedilir** ve düzeltme istenir.

---

## 0. Temel İlke: Sıfır Maliyet, Sıfır Vektör, Maksimum Tekinsizlik

- **Harici ücretli API, API anahtarı, uzak URL, harici `.glb` / `.mp3` / `.png` dosyası YASAKTIR.**
- Tüm geometri Three.js prosedürel API'leriyle, tüm dokular **Canvas API** ile, tüm sesler **Web Audio API** ile, tüm kayıtlar **IndexedDB** ile, tüm harita/diyalog/belgeler **JSON** ile tarayıcı içinde %100 yerel üretilecektir.
- Oyunun görsel hedefi: **1997 Kasım ayı Türkiye taşra/Trakya-Balkan sınır kasabası atmosferi.** 17. yüzyıl Osmanlı taş mimarisi ile 1980'ler–90'lar Türk devlet betonarme mimarisinin birbirinin içine geçmiş, nemli, paslı, küllü ve çürümüş hali.

---

## 1. KURAL 1 — Karakterler ve Yaratıklar Asla Geometrik/Kutu veya Vektörel Durmayacak

### Kesin Yasaklar
- Üst üste dizilmiş ham `BoxGeometry`, `SphereGeometry`, `CylinderGeometry` veya `ConeGeometry` ile gövde, kafa, kol, bacak yapmak **KESİNLİKLE YASAKTIR**.
- Simetrik, oyuncak bebek veya Minecraft/Roblox benzeri blok anatomi **YASAKTIR**.
- Düz tek renkli (`MeshBasicMaterial` veya dokusuz `MeshStandardMaterial`) karakter yüzeyleri **YASAKTIR**.

### Zorunlu Organik Modelleme Teknikleri (`src/world/organicGeo.ts` / `src/entities/`)
Her insan, ceset ve yaratık modeli şu tekniklerden en az üçünü birlikte kullanmalıdır:
1. **`LatheGeometry` (Profil Tornalama):** Göğüs kafesi, karın çöküklüğü, boyun, bacak/kol kas incelmeleri ve kafa-çene silueti için çok noktalı `Vector2` profilleri.
2. **`TubeGeometry` + `CatmullRomCurve3`:** Bükülmüş omurgalar, deforme olmuş uzuvlar, sarkan paçavralar, boyun/tendon hatları ve kırık şaman asası (*çevgen*).
3. **Vertex Displacement (Çok Katmanlı FBM / Simplex Gürültü Deformasyonu):** Simetriyi bozmak için vertex pozisyonlarını normal boyunca organik biçimde kaydırıp mutlaka `geometry.computeVertexNormals()` çağırmak.
4. **Oyuk Göz Çukurları & Çene/Kaburga Silueti:** Yüzler düz küre olmayacak; burun köprüsü, elmacık kemikleri, çökük göz çukurları ve yarım açık çene profili vertex deformasyonu veya birleştirilmiş profil mesh'leriyle verilecek.
5. **Yırtık Kumaş Katmanları (`alphaMap` + `alphaTest` + `DoubleSide`):** Paltolar, yırtık elbiseler ve kefen şeritleri için Canvas API ile yırtık kenarlı `alphaMap` üretilip dalgalı `PlaneGeometry` / `TubeGeometry` şeritleri sarkıtılacak.
6. **Hiyerarşik `THREE.Group` + Prosedürel Korku Animasyonu:**
   - Saf kodla kırılgan `AnimationClip` / `AnimationMixer` yazmak **yasaktır**.
   - İskelet `root -> pelvis -> spine -> chest -> neck -> head` ve `shoulder -> upperArm -> forearm -> hand` şeklinde hiyerarşik `THREE.Group` eklemlerinden kurulacak.
   - Hareket yalnızca yumuşak `sin/cos` yürüyüşü olmayacak; rastgele zamanlı **ani boyun kırılması / omuz seğirmesi (*Silent Hill twitch*)**, aksak adım asimetrisi ve nefes darlığı ritmi eklenecek.

### Varlık Bazlı Zorunlu Tasarım Kuralları
- **Kerem (34, Eski Polis / Adli Arşivci):** 90'lar kesim koyu yağmurluk/ceket yakası (katmanlı `LatheGeometry` + kumaş şeritleri), göğüste kemer/klipsle sabitlenmiş **el feneri**, belde telsiz/radyo silueti, organik kafa-saç profili, omuz ve gövde yürüyüş salınımı.
- **Abasılar (Temel Düşman):** Türk Söylence Sözlüğü'ndeki tasvire uygun; **tek kollu veya bir kolu ters eklemden bükülmüş**, kaburgaları seçilen ince gövdeli, kül-gri lekeli tenli (`roughnessMap` + damar/kül `bumpMap`), çökük yüzlü organik figür. Yaklaşırken düzensiz sendeleme ve ani baş seğirmesi.
- **Albıs / Al Karısı (Psikolojik Tehdit):** Yırtık kızıl (**Al**) kumaş katmanları içinde süzülen ince uzun siluet; yüzü düşük çözünürlüklü piksel/leke bozulmasıyla eriyen maske/yüz dokusu; **yaklaştığında Kerem'in el fenerini titretir (intensity jitter) ve el radyosunu boğuk kadın ağıtlarına (*Yug*) çevirir.**
- **Küllü Çıngıraklı (Sürü / Koridor Düşmanı):** Okul ve sarnıç koridorlarında tavandan, havalandırma mazgallarından sızan çok eklemli (`CatmullRomCurve3` segmentli) sürünen deforme gölge-uzuv kümesi; organik kabuk/kül dokulu, titreşimli tırmanma animasyonu.
- **Kara İye (Ana Takipçi / Boss):** 17. yüzyıl kale muhafızı paslı demir zırh plakaları ile yeraltı çamur/pasının kaynaştığı ağır gövde; omuzdan çıkıntılı paslı plakalar, kırık Osmanlı miğferi/başlık silueti, elinde paslı demir kanca veya kırık şaman asası (**çevgen**). Ağır tok adım sarsıntısı (*camera micro-shake* + Web Audio sub-bass darbe).

---

## 2. KURAL 2 — Sıfır Vektörel / Flat / Çizgi Film Estetiği (Gerçekçi Kirli PBR)

### Kesin Yasaklar
- `MeshBasicMaterial` kullanımı (yalnızca röntgen ışık kutusu iç yüzeyi, minik gösterge LED'leri veya yarı saydam hacimsel ışık konileri hariç) **YASAKTIR**.
- Düz renkli, dokusuz, plastik görünümlü duvarlar, zeminler ve nesneler **YASAKTIR**.
- Neon, aşırı doygun, temiz vektörel SVG/Illustrator renkleri ve `toon` / siyah kontur çizgileri **YASAKTIR**.

### Zorunlu Canvas API PBR Doku Fabrikası (`src/textures/pbrFactory.ts`)
- Her yüzey materyali (`MeshStandardMaterial` veya `MeshPhysicalMaterial`) en az **`512×512`**, ana duvar ve zeminler **`1024×1024`** çözünürlükte prosedürel Canvas API çıktısı kullanmalıdır.
- Her materyal seti en az 3 kanal üretmelidir:
  1. `map` (`SRGBColorSpace`): Albedo renk + kir + leke.
  2. `bumpMap` (veya türetilmiş tangent-space `normalMap`): Çatlak, sıva kabarması, tuğla derzi, pas kabarcığı derinliği.
  3. `roughnessMap`: Islak ve kuru bölgeler arasında gerçekçi ışık kırılması (`0.15–0.30` ıslak arnavut kaldırımı/su birikintisi vs. `0.85–0.98` kuru sıva/kül).
- **4 Katmanlı Prosedürel Doku Kompozisyonu (Zorunlu):**
  1. **Taban Doku & Gürültü:** Çok oktavlı FBM + Voronoi çatlakları / sıva pütürü / taş damarları.
  2. **Dikey Nem, Rutubet ve Pas Akıntısı:** Zemine yakın eteklerde koyu küf/nem yükselmesi, pencere altı ve boru çevresinde pas damlaları.
  3. **Katman Soyulması & Kazıntı:** Dökülen yeşil okul yağlı boyasının altından çıkan gri beton/tuğla; sarnıç taşlarında kazınmış yanık kızıl (**Al**) Türk damgaları.
  4. **Mikro Kir & Kenar Aşınması:** İnce toz, is karası, yağlı parmak/el izi lekeleri.

### Aydınlatma, Sis ve Renk Paleti Disiplini
- Renderer ayarları: `ACESFilmicToneMapping`, `toneMappingExposure` ≈ `0.9–1.05`, `SRGBColorSpace`, `PCFSoftShadowMap`.
- **İki Dünya Renk ve Işık Tablosu (Emel Esin & Yaşar Kalafat):**

| Özellik | Sisli Dünya (**Ak-Yaruk**) | Öteki Dünya (**Al-Karang**) |
| :--- | :--- | :--- |
| **Renk Paleti** | Kirli beyaz, küllü gri, soluk hardal, pas yeşili, solgun beton. | Zifiri siyah, yanık kızıl (**Al**), pas kahvesi, küflü bakır. |
| **Hava ve Sis** | `FogExp2` ile **6–8 metre** ötesini kapatan yoğun sis + yavaşça süzülen kül/kar parçacıkları (`InstancedMesh`/Points). | Mutlak karanlık (`FogExp2` çok yoğun siyah); görüş neredeyse tamamen Kerem'in ceket feneriyle sınırlı. |
| **Ortam Işığı** | Çok düşük soluk kül-hardal `HemisphereLight` (`intensity <= 0.25`). | Neredeyse sıfır (`intensity <= 0.04`). |
| **El Feneri** | Gölge düşüren `SpotLight` (yumuşak `penumbra >= 0.45`, gerçekçi IES/konik düşüş, hafif pil/korkuya bağlı titreme). | Tek ana ışık kaynağı; Albıs yaklaşınca keskin titreme ve voltaj düşüşü. |
| **Geçiş Tetikleyicisi** | Normal akış. | Paslı belediye/minare hoparlörlerinden gelen bozuk kaset yankılı **sela-statik uğultusu** ve derinden vuran **şaman davulu** ritmi. |

- Ekran üstü atmosfer: Ağır PS1 320×240 piksel shader yerine tam netlikte **ince CSS/canvas film grain + koyu vignette** kullanılır.

---

## 3. KURAL 3 — Odalar ve Mekânlar Asla Kutu / Steril Geometri Olmayacak

### Kesin Yasaklar
- 4 düz duvar + 1 düz zemin + 1 düz tavandan oluşan boş kutu odalar **KESİNLİKLE YASAKTIR**.
- Duvara düz resim gibi yapıştırılmış ("boyalı dikdörtgen") kapı ve pencereler **YASAKTIR**; kapı kasaları, eşikler, pervazlar ve pencere nişleri gerçek 3D derinliğe (`ExtrudeGeometry` / çok parçalı çerçeve) sahip olmalıdır.
- Kusursuz 90° grid dizilimli temiz eşyalar **YASAKTIR**.

### Zorunlu Katmanlı Mimari Kiti (`src/world/architectureKit.ts`)
Her iç mekân ve sokak modülü şu mimari katmanları içermek zorundadır:
1. **Zemin–Duvar ve Duvar–Tavan Geçişleri:** Süpürgelikler (*baseboard*), tavan kirişleri, kolon çıkıntıları, köşelerde paslı yağmur olukları veya elektrik kanalları.
2. **Mekânsal Aşınma & Çift Dönem Melezliği:** 1980'ler–90'lar devlet betonarme/sıvalı duvarlarının yer yer patlayıp altından **17. yüzyıl Osmanlı kesme taş kemerlerinin (`ExtrudeGeometry` taş kilitli kemer)** görünmesi.
3. **Tesisat & Kablo Detayları:** Tavandan sarkan paslı borular, sarkık elektrik kabloları (`TubeGeometry` + `CatmullRomCurve3`), kırık floresan armatürleri (hafif sallanan).
4. **Zemin Kaosu & Kusurlu Yerleşim:** Devrilmiş sandalyeler/sıralar (`±3°–15°` eğim), moloz/kül öbekleri, ıslak su birikintisi yamaları (`roughness: 0.12`), duvar diplerinde kir/yosun birikintileri.
5. **Kamera Açısı Disiplini:** Dar koridorlarda yarı-sabit daralan korku kamera açıları (tetikleyici bölgelere bağlı pürüzsüz geçiş) + açık alanlarda omuz arkası/yakın takip; hiçbir açı duvarların arkasına/içine girmeyecek.

### 4 Ana Mekânın Zorunlu Mimari ve Obje Listesi
1. **Bölüm 1 — Karasagun Girişi ve Eski Çarşı:**
   - **Renault 12 / Toros (Çok Parçalı Organik/Endüstriyel Model):** Asla 2 kutu değil! Eğimli kaput profili, çamurluk kemerleri, A/B/C tavan direkleri, tekerlek yuvaları ve dişli lastikler, kırık ön cam çerçevesi, solmuş beyaz/bej paslı boya, açık kalmış eğri bagaj veya kapı.
   - **Kırık PTT Telefon Kulübesi:** Paslı metal çerçeve, kırık cam paneller (yerde cam kırıkları), sallanan kablo ucunda ahize (`TubeGeometry`), solmuş PTT tabelası.
   - **Esnaf Dükkânları & Taş Han:** Yarı inik oluklu metal kepenkler (`bumpMap` oluklu sac), ahşap tabela kalıntıları, arnavut kaldırımlı dar sokak (`bumpMap` + ıslak derz `roughnessMap`), kemerli yıkık **Taş Han** girişi ve avlusu.
2. **Bölüm 2 — Karasagun Yatılı Bölge Okulu:**
   - Alt yarısı kirli yeşil yağlı boya, üst yarısı sararmış kireç/sıva, ortası koyu ahşap/boya şeritli devlet okulu koridorları.
   - Soğuk mozaik/karo zemin, döküm demir **kömür sobaları** ve dirsekli soba boruları, devrilmiş ahşap-demir okul sıraları, duvarda solmuş pano.
   - **Issız Avlu:** Çatlamış mermer/beton kaide üzerinde **Atatürk büstü**, kuru yaprak/kül birikintisi.
   - **Okul Kömürlüğü → Osmanlı Taş Mahzeni:** Kömür yığınları ve paslı küreklerin ardından çökmüş duvardan 17. yüzyıl kemerli taş mahzene inen taş basamaklar.
3. **Bölüm 3 — Eski Verem Dispanseri / Sağlık Ocağı:**
   - Kırık ve yer yer dökülmüş beyaz hastane fayansları (altından rutubetli sıva görünür).
   - Kumaş kıvrımlı yeşil **bez paravanlar** (ayaklı metal boru iskelet + kıvrımlı kumaş mesh).
   - Titreyen soğuk mavi-beyaz **röntgen ışık kutuları** (üzerinde göğüs/kafatası röntgen filmi dokusu).
   - Paslı muayene sedyeleri, serum askıları, kırık ilaç dolapları ve duvarlarda **Akbuğa (beyaz yılan)** simgesiyle çarpıtılmış hasta karakalem/kan çizimleri.
4. **Bölüm 4 — Tılsımlı Sarnıç ve Eski Kale Kalıntısı (Final):**
   - Su damlayan kemerli taş dehlizler, sarnıç sütunları ve zifiri boşluğa bakan paslı demir **ızgara yürüme yolları** (`alphaMap` delikli ızgara + altındaki su yansıması).
   - Eski **hamam kubbesi** açıklığından süzülen tozlu hacimsel ışık hüzmesi.
   - **Fizik Kurallarını Yitiren Öklid-Dışı Kapılar:** Aynı kapıdan geçildiğinde arkadaki odanın veya yılın (1974 dispanseri ↔ 1660 kale mahzeni ↔ 1997 sarnıcı) dinamik olarak değişmesi.

---

## 4. KURAL 4 — Arayüz (UI), Ses, Fizik ve Performans Kuralları

### Arayüz (UI) — 1997 Adli Arşiv & Kaset Estetiği
- Modern yuvarlatılmış SaaS kartları, neon butonlar ve emoji/ikonik web fontları **YASAKTIR**.
- Arayüz; 1997 Türk polis/adli tıp kâğıt dosyaları, daktilo/damga yazıları, yıpranmış kaset etiketleri, paslı metal çerçeveler ve soluk sepia/kâğıt/koyu gri paletiyle kurgulanacaktır.
- Tüm metinler, belgeler, menü seçenekleri, envanter açıklamaları **akıcı, edebi ve döneme uygun Türkçe** olacaktır.

### Web Audio API Ses Kuralları (`src/audio/`)
- Hiçbir harici `.mp3`/`.wav` kullanılmadan tüm sesler gerçek zamanlı sentezlenecektir:
  - **El Radyosu:** En yakın düşmana göre artan beyaz/pembe gürültü + bant geçiren filtre modülasyonu; **Albıs** yakınında boğuk kadın ağıtı (**Yug**) formant sentezi.
  - **Dünya Geçişi:** Belediye/minare hoparlörü bant sınırlı (*bandpass 400–2400 Hz*) bozuk kaset yankılı sela-statik uğultusu + alt frekans **şaman davulu** darbesi.
  - **Foley & Ortam:** Taş/mozaik/demir ızgara yüzeyine göre değişen adım sesi, paslı kapı gıcırtısı, fener açma/kapama mekanik tıkırtısı, rüzgâr/kül uğultusu.

### Fizik, Yapay Zekâ ve Performans Sınırları
- **Çarpışma:** 2D Grid + AABB kaydırmalı duvar çarpışması + Raycast etkileşim (Rapier.js WASM kullanılmaz).
- **Yol Bulma:** 2D Grid **A\*** algoritması (kapı ve engel maliyetlerini hesaba katar).
- **Performans Bütçesi:** Hedef **60 FPS**; tekrarlayan obje/parçacıklar için `InstancedMesh`, ortak materyal havuzu (cache) ve bölüm geçişlerinde eski geometri/doku/materyallerin eksiksiz `dispose()` edilmesi zorunludur.
