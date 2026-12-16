export class SoundEffects {
  constructor(
    private ctx: AudioContext,
    private out: AudioNode,
    private noise: AudioBuffer,
  ) {}
  tone(
    hz: number,
    end: number,
    duration: number,
    amount: number,
    delay = 0,
    type: OscillatorType = 'sine',
    bus = this.out,
  ) {
    const osc = this.ctx.createOscillator(),
      gain = this.ctx.createGain(),
      t = this.ctx.currentTime + delay
    osc.type = type
    osc.frequency.setValueAtTime(hz, t)
    osc.frequency.exponentialRampToValueAtTime(end, t + duration)
    gain.gain.setValueAtTime(0, t)
    gain.gain.linearRampToValueAtTime(amount, t + Math.min(0.038, duration * 0.12))
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    osc.connect(gain).connect(bus)
    osc.start(t)
    osc.stop(t + duration)
  }
  burst(freq: number, duration: number, amount: number, delay = 0, bus = this.out) {
    const n = this.ctx.createBufferSource(),
      f = this.ctx.createBiquadFilter(),
      gain = this.ctx.createGain()
    n.buffer = this.noise
    n.loop = true
    f.type = 'bandpass'
    f.frequency.value = freq
    const now = this.ctx.currentTime + delay
    gain.gain.setValueAtTime(amount, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
    n.connect(f).connect(gain).connect(bus)
    n.start(now)
    n.stop(now + duration)
  }
  step(metal: boolean) {
    this.burst(metal ? 1457 : 553, 0.24, 0.26)
    this.tone(metal ? 385 : 113, metal ? 335 : 51, metal ? 0.43 : 0.148, 0.095)
  }
  click() {
    this.burst(2800, 0.067, 0.41)
    this.tone(710, 317, 0.046, 0.13, 0.054)
  }
  shift() {
    this.burst(1450, 3.74, 0.63)
    const filter = this.ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = 1050
    filter.Q.value = 0.68
    const echo = this.ctx.createDelay()
    echo.delayTime.value = 0.281
    const feedback = this.ctx.createGain()
    feedback.gain.value = 0.38
    filter.connect(this.out)
    filter.connect(echo).connect(feedback).connect(this.out)
    feedback.connect(echo)
    for (const [i, hz] of [221, 246, 233, 196, 174].entries()) {
      this.tone(hz, hz * 0.96, 1.7, 0.31, i * 0.43, 'sawtooth', filter)
      this.tone(117, 39, 0.86, 0.55, i * 0.61)
      this.burst(114, 0.53, 0.58, i * 0.61)
    }
    window.setTimeout(() => {
      feedback.disconnect()
      echo.disconnect()
      filter.disconnect()
    }, 6500)
  }
}
