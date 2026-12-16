export type Screen = 'title' | 'pause' | 'death' | 'finish'
export class TitleAndEnd {
  readonly el = document.createElement('section')
  constructor() {
    this.el.id = 'menu'
    document.body.append(this.el)
  }
  show(screen: Screen, canLoad: boolean, storageError = false) {
    this.el.hidden = false
    this.el.dataset.screen = screen
    const [label, title, description] = {
      title: ['14 KASIM 1997', 'KARASAGUN', 'Eski Çarşı'],
      pause: ['TAŞ HAN SOKAĞI', 'Ara verildi', ''],
      death: ['KAYIP ŞAHIS DOSYASI', 'İz kayboldu', 'Defterde artık senin de adın var.'],
      finish: [
        'BİRİNCİ BÖLÜM SONU',
        'Yoklama',
        'Sis çekildi. Avucumda okulun anahtarı, arkamda çarşının sesi. Aylin’in izleri yatılı okula çıkıyor.',
      ],
    }[screen]
    const option = (id: string, text: string) => '<button data-action="' + id + '">' + text + '</button>'
    this.el.innerHTML = `<div class="menu-inner">
      <div class="date">${label}</div>
      <h1>${title}</h1>
      <p>${description}</p>
      <nav>
        ${screen === 'pause' ? option('resume', 'Oyuna dön') : ''}
        ${screen === 'finish' ? option('return', 'Çarşıya dön') : ''}
        ${canLoad ? option('load', 'Kayıttan devam et') : ''}
        ${screen !== 'pause' ? option('new', screen === 'title' ? 'Yeni oyun' : 'Baştan başla') : ''}
        ${option('help', 'Kontroller')}
      </nav>
      <aside hidden>WASD · Yürü &nbsp; / &nbsp; Shift + W · Koş<br>Fare · Tıkla veya sürükle &nbsp; / &nbsp; Tekerlek · Yakınlaş &nbsp; / &nbsp; E · İncele ve kaydet<br>Tab · Dosya &nbsp; / &nbsp; F · Fener &nbsp; / &nbsp; R · Radyo<br>Boşluk · Yakın hamle &nbsp; / &nbsp; Q · Uzak hamle<br>H · İpuçları &nbsp; / &nbsp; Esc · Duraklat<br><small>Kerem · <a href="https://sketchfab.com/3d-models/90s-survival-horror-protagonist-psx-style-cb4302ee78264867ab1d77b2cb59eacd" target="_blank" rel="noopener noreferrer">90s Survival Horror Protagonist (PSX Style)</a> · Jim Wing · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a><br>Uyarlama, iskelet, ceket rengi ve aksesuarlar · KARASAGUN</small></aside>
      ${storageError ? '<small>Tarayıcı kayıt alanına erişilemiyor.</small>' : ''}
      </div>`
  }
}
