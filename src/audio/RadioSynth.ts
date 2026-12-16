export class RadioSynth {
  private gain: GainNode
  private filter: BiquadFilterNode
  constructor(
    private ctx: AudioContext,
    noise: AudioBufferSourceNode,
    out: AudioNode,
  ) {
    this.filter = ctx.createBiquadFilter()
    this.filter.type = 'bandpass'
    this.filter.Q.value = 1.8
    this.gain = ctx.createGain()
    this.gain.gain.value = 0
    noise.connect(this.filter).connect(this.gain).connect(out)
  }
  update(strength: number) {
    const t = this.ctx.currentTime
    this.filter.frequency.setTargetAtTime(860 + strength * 1420 + 116 * Math.sin(t * 13), t, 0.066)
    this.gain.gain.setTargetAtTime(strength * (0.49 + 0.16 * Math.sin(t * 19)), t, 0.07)
  }
}
