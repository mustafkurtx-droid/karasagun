import { SoundEffects } from './SoundEffects'
import { RadioSynth } from './RadioSynth'
import { rng } from '../textures/noise'
export class AudioEngine {
  private ctx?: AudioContext
  private master?: GainNode
  private radio?: RadioSynth
  private tape?: GainNode
  fx?: SoundEffects
  unlock() {
    if (this.ctx) {
      void this.ctx.resume()
      return
    }
    const c = (this.ctx = new AudioContext())
    void c.resume()
    const master = (this.master = c.createGain())
    master.gain.value = 0.44
    master.connect(c.destination)
    const buffer = c.createBuffer(1, c.sampleRate * 3, c.sampleRate),
      data = buffer.getChannelData(0),
      rand = rng(1974)
    for (let i = 0; i < data.length; i++) data[i] = rand() * 2 - 1
    const noise = c.createBufferSource()
    noise.buffer = buffer
    noise.loop = true
    const wind = c.createBiquadFilter()
    wind.type = 'lowpass'
    wind.frequency.value = 321
    const gain = c.createGain()
    gain.gain.value = 0.19
    noise.connect(wind).connect(gain).connect(master)
    const lfo = c.createOscillator(),
      depth = c.createGain()
    lfo.frequency.value = 0.13
    depth.gain.value = 121
    lfo.connect(depth).connect(wind.frequency)
    lfo.start()
    this.radio = new RadioSynth(c, noise, master)
    noise.start()
    const reverb = c.createConvolver(),
      impulse = c.createBuffer(1, c.sampleRate * 1.4, c.sampleRate)
    const samples = impulse.getChannelData(0)
    for (let i = 0; i < samples.length; i++) samples[i] = (rand() * 2 - 1) * (1 - i / samples.length) ** 3
    reverb.buffer = impulse
    const room = c.createGain(),
      wet = c.createGain()
    wet.gain.value = 0.21
    room.connect(reverb).connect(wet).connect(master)
    room.connect(master)
    this.fx = new SoundEffects(c, room, buffer)
  }
  proximity(level: number) {
    this.radio?.update(level)
  }
  pause(yes: boolean) {
    if (this.ctx && this.master)
      this.master.gain.setTargetAtTime(yes ? 0.035 : 0.44, this.ctx.currentTime, 0.032)
  }
  playTape() {
    this.stopTape()
    if (!this.ctx || !this.master || !this.fx) return
    this.tape = this.ctx.createGain()
    this.tape.connect(this.master)
    this.fx.click()
    for (let i = 0; i < 14; i++) {
      this.fx.burst(2140, 1.6, 0.12, i * 0.75, this.tape)
      this.fx.tone(97 + (i % 3), 91, 1.17, 0.039, i * 0.75, 'triangle', this.tape)
      if (i % 4 !== 3) this.fx.tone(238 + i * 2, 168, 0.71, 0.063, i * 0.75, 'triangle', this.tape)
    }
  }
  stopTape() {
    this.tape?.disconnect()
    this.tape = undefined
  }
  dispose() {
    this.stopTape()
    void this.ctx?.close()
  }
}
