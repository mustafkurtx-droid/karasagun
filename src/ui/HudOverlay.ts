import type { GameState } from '../core/GameState'
export class HudOverlay {
  readonly status = document.createElement('div')
  readonly hint = document.querySelector<HTMLElement>('#hint')!
  readonly bar = document.querySelector('footer')!
  private remaining = 0
  private message = ''
  private help = true
  constructor() {
    this.status.id = 'status'
    document.body.append(this.status)
    this.bar.innerHTML =
      '<span>WASD <i>Yürü</i></span><span>Sağ fare <i>Bak</i></span><span>E <i>İncele</i></span><span>Tab <i>Dosya</i></span><span>F <i>Fener</i></span><span>R <i>Radyo</i></span><span>Esc <i>Menü</i></span><span>H <i>Gizle</i></span>'
    this.visible(false)
  }
  toggle() {
    this.help = !this.help
    this.bar.hidden = !this.help
  }
  visible(show: boolean) {
    this.hint.hidden = this.status.hidden = !show
    this.bar.hidden = !show || !this.help
  }
  say(message: string, duration = 2.6) {
    this.remaining = duration
    this.message = message
  }
  update(dt: number, s: GameState, radio: boolean, focus: string, objective: string) {
    this.remaining -= dt
    const info =
      'CAN ' +
      s.health +
      '   /   ' +
      (s.flashlight ? 'FENER AÇIK' : 'FENER KAPALI') +
      '   /   ' +
      (radio ? 'RADYO AÇIK' : 'RADYO KAPALI') +
      '   /   MERMİ ' +
      s.ammo
    const label = this.remaining > 0 ? this.message : focus ? '[E]  ' + focus : ''
    if (this.hint.textContent !== label) this.hint.textContent = label
    const stats = info + '\n' + objective
    if (this.status.textContent !== stats) this.status.textContent = stats
  }
}
