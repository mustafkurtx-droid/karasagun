import type { GameState } from '../core/GameState'
import docs from '../data/loreDocuments.json'
import type { AudioEngine } from '../audio/AudioEngine'
export type Page = 'address' | 'tape' | 'register' | 'items'
export class DossierMenu {
  readonly el = document.createElement('section')
  private timer?: number
  private playing = false
  constructor(private audio: AudioEngine) {
    this.el.id = 'dossier'
    this.el.hidden = true
    document.body.append(this.el)
  }
  close() {
    this.el.hidden = true
    this.el.classList.remove('running')
    this.audio.stopTape()
    this.playing = false
    window.clearInterval(this.timer)
  }
  show(state: GameState, id: Page) {
    this.close()
    this.el.hidden = false
    if (id === 'address' || id === 'register') state.readDocs.add(id)
    const tab = (page: Page, name: string) =>
      '<button aria-pressed="' + (id === page) + '" data-action="' + page + '">' + name + '</button>'
    const sheet =
      id === 'items'
        ? {
            title: 'Kişisel eşyalar',
            meta: 'Kerem  /  Adli arşiv',
            body: [...state.inventory].join('\n') + '\n\nKalan mermi   ' + state.ammo,
          }
        : docs[id]
    this.el.innerHTML = `<article>
      <header><span>ADLİ ARŞİV &nbsp; / &nbsp; KAYIP ŞAHIS</span><button data-action="close">Kapat ×</button></header>
      <nav>${tab('items', 'Envanter')}${tab('address', 'Adres notu')}${tab('tape', 'Kaset')}${state.flags.desk ? tab('register', 'Defter') : ''}</nav>
      <h2>${sheet.title}</h2><small>${sheet.meta}</small>
      ${
        'body' in sheet
          ? '<p>' + sheet.body + '</p>'
          : `<div class="tape"><b>AYLİN &nbsp; / &nbsp; 01</b><div><i></i><em></em><i></i></div></div>
      <button data-action="play" class="play">Kaseti dinle</button>
      <div id="transcript" aria-live="polite"></div>`
      }
      <div class="stamp">KARASAGUN<br>14 KAS 1997</div></article>`
  }
  play(state: GameState) {
    const text = this.el.querySelector<HTMLElement>('#transcript')!
    const button = this.el.querySelector('button.play')!
    if (this.playing) {
      this.audio.stopTape()
      window.clearInterval(this.timer)
      this.playing = false
      button.textContent = 'Baştan dinle'
      this.el.classList.remove('running')
      return
    }
    this.audio.playTape()
    this.playing = true
    this.el.classList.add('running')
    button.textContent = 'Durdur'
    let i = 0
    text.textContent = docs.tape.lines[0]
    this.timer = window.setInterval(() => {
      i++
      if (i < docs.tape.lines.length) text.textContent = docs.tape.lines[i]
      else {
        state.flags.heard = true
        this.playing = false
        this.el.classList.remove('running')
        button.textContent = 'Tekrar dinle'
        window.clearInterval(this.timer)
        this.audio.stopTape()
      }
    }, 2600)
  }
}
