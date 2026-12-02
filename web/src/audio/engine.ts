/*
  KINETIC-08 Audio Engine
  Frontend Skill: Web Audio scheduling de baja latencia + grafo DSP modular.
  - Secuenciador 6x16 con lookahead scheduler.
  - Sintetizador en vivo con formas de onda + arpegiador.
  - FX master: low-pass (cutoff/res), delay (time/feedback), drive/bitcrush.
  - Analyser para visualizador canvas.
*/
export type TrackId = 'kick' | 'snare' | 'hihat' | 'perc' | 'bass' | 'stab'
export type Wave = 'sine' | 'sawtooth' | 'square' | 'triangle'
export type ArpMode = 'off' | 'up' | 'down' | 'random'

export interface TrackState {
  id: TrackId
  name: string
  color: string
  steps: boolean[]
  mute: boolean
  solo: boolean
  volume: number // 0..1
}

export const STEPS = 16
export const TRACKS: { id: TrackId; name: string; color: string }[] = [
  { id: 'kick', name: 'KICK', color: '#CCFF00' },
  { id: 'snare', name: 'SNARE', color: '#FAFAFA' },
  { id: 'hihat', name: 'HI-HAT', color: '#A1A1AA' },
  { id: 'perc', name: 'PERC', color: '#F59E0B' },
  { id: 'bass', name: 'ACID BASS', color: '#CCFF00' },
  { id: 'stab', name: 'CHORD STAB', color: '#FAFAFA' },
]

export const PRESETS: Record<string, Record<TrackId, number[]>> = {
  'TECNO OSCURO': { kick:[0,4,8,12], snare:[4,12], hihat:[2,6,10,14], perc:[3,11], bass:[0,3,6,8,11,14], stab:[0,8] },
  'CIBER BREAKS': { kick:[0,10], snare:[4,12,14], hihat:[0,2,4,6,8,10,12,14], perc:[7,15], bass:[0,6,8,14], stab:[4,12] },
  'DUB PROFUNDO': { kick:[0,8], snare:[12], hihat:[4,12], perc:[2,10], bass:[0,3,8,11], stab:[0] },
  'INDUSTRIAL': { kick:[0,2,8,10], snare:[4,12], hihat:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15], perc:[6,14], bass:[0,2,8,10], stab:[4] },
  'PULSO AMBIENTAL': { kick:[0,8], snare:[], hihat:[4,12], perc:[2,6,10,14], bass:[0,8], stab:[0,4,8,12] },
}

function makeCurve(amount: number) {
  const n = 44100
  const curve = new Float32Array(n)
  const k = amount * 100
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1
    curve[i] = ((1 + k) * x) / (1 + k * Math.abs(x))
  }
  return curve
}

export class AudioEngine {
  ctx: AudioContext | null = null
  master: GainNode | null = null
  analyser: AnalyserNode | null = null
  filter: BiquadFilterNode | null = null
  delay: DelayNode | null = null
  delayFeedback: GainNode | null = null
  delayWet: GainNode | null = null
  dry: GainNode | null = null
  shaper: WaveShaperNode | null = null
  noise: AudioBuffer | null = null
  trackGains: Record<TrackId, GainNode> = {} as any

  async ensure() {
    if (this.ctx) { if (this.ctx.state === 'suspended') await this.ctx.resume(); return }
    const Ctx = window.AudioContext || (window as any).webkitAudioContext
    const ctx = new Ctx()
    this.ctx = ctx
    this.noise = this.makeNoise(ctx)

    const master = ctx.createGain(); master.gain.value = 0.8
    const analyser = ctx.createAnalyser(); analyser.fftSize = 2048
    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 12000; filter.Q.value = 0.7
    const shaper = ctx.createWaveShaper(); shaper.curve = makeCurve(0.1) as any; shaper.oversample = '2x'
    const delay = ctx.createDelay(1.0); delay.delayTime.value = 0.25
    const delayFeedback = ctx.createGain(); delayFeedback.gain.value = 0.2
    const delayWet = ctx.createGain(); delayWet.gain.value = 0.15
    const dry = ctx.createGain(); dry.gain.value = 1

    // bus: tracks -> shaper -> filter -> dry/delay -> master -> analyser -> dest
    shaper.connect(filter)
    filter.connect(dry)
    filter.connect(delay)
    delay.connect(delayFeedback)
    delayFeedback.connect(delay)
    delay.connect(delayWet)
    dry.connect(master)
    delayWet.connect(master)
    master.connect(analyser)
    analyser.connect(ctx.destination)

    this.master = master; this.analyser = analyser; this.filter = filter
    this.delay = delay; this.delayFeedback = delayFeedback; this.delayWet = delayWet
    this.dry = dry; this.shaper = shaper

    for (const t of TRACKS) {
      const g = ctx.createGain(); g.gain.value = 0.8; g.connect(shaper); this.trackGains[t.id] = g
    }
  }

  makeNoise(ctx: AudioContext) {
    const b = ctx.createBuffer(1, ctx.sampleRate * 1, ctx.sampleRate)
    const d = b.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    return b
  }

  setFilter(freq: number, q: number) {
    if (this.filter) { this.filter.frequency.value = freq; this.filter.Q.value = q }
  }
  setDelay(time: number, feedback: number) {
    if (this.delay) this.delay.delayTime.value = time
    if (this.delayFeedback) this.delayFeedback.gain.value = feedback
    if (this.delayWet) this.delayWet.gain.value = Math.min(0.8, feedback + 0.1)
  }
  setDrive(amount: number) {
    if (this.shaper) this.shaper.curve = makeCurve(amount) as any
  }
  setTrackVolume(id: TrackId, v: number) {
    if (this.trackGains[id]) this.trackGains[id].gain.value = v
  }

  playTrack(id: TrackId, time?: number) {
    if (!this.ctx || !this.trackGains[id]) return
    const ctx = this.ctx
    const dest = this.trackGains[id]
    const t = time ?? ctx.currentTime
    if (id === 'kick') {
      const o = ctx.createOscillator(), g = ctx.createGain()
      o.type='sine'; o.frequency.setValueAtTime(140,t); o.frequency.exponentialRampToValueAtTime(35,t+0.14)
      g.gain.setValueAtTime(1,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.4)
      o.connect(g); g.connect(dest); o.start(t); o.stop(t+0.42)
    } else if (id === 'snare') {
      const n = ctx.createBufferSource(); n.buffer=this.noise
      const ng = ctx.createGain(); ng.gain.setValueAtTime(0.8,t); ng.gain.exponentialRampToValueAtTime(0.001,t+0.18)
      const hp = ctx.createBiquadFilter(); hp.type='highpass'; hp.frequency.value=1800
      n.connect(hp); hp.connect(ng); ng.connect(dest); n.start(t); n.stop(t+0.2)
      const o=ctx.createOscillator(), g=ctx.createGain(); o.type='triangle'; o.frequency.setValueAtTime(220,t)
      g.gain.setValueAtTime(0.5,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.12)
      o.connect(g); g.connect(dest); o.start(t); o.stop(t+0.13)
    } else if (id === 'hihat') {
      const n=ctx.createBufferSource(); n.buffer=this.noise
      const g=ctx.createGain(); g.gain.setValueAtTime(0.32,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.05)
      const hp=ctx.createBiquadFilter(); hp.type='highpass'; hp.frequency.value=7000
      n.connect(hp); hp.connect(g); g.connect(dest); n.start(t); n.stop(t+0.06)
    } else if (id === 'perc') {
      const o=ctx.createOscillator(), g=ctx.createGain(); o.type='square'
      o.frequency.setValueAtTime(900,t); o.frequency.exponentialRampToValueAtTime(300,t+0.06)
      g.gain.setValueAtTime(0.15,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.08)
      o.connect(g); g.connect(dest); o.start(t); o.stop(t+0.09)
    } else if (id === 'bass') {
      const o=ctx.createOscillator(), g=ctx.createGain(); o.type='sawtooth'
      o.frequency.setValueAtTime(55,t); o.frequency.exponentialRampToValueAtTime(41,t+0.22)
      const lp=ctx.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=900
      g.gain.setValueAtTime(0.35,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.3)
      o.connect(lp); lp.connect(g); g.connect(dest); o.start(t); o.stop(t+0.32)
    } else if (id === 'stab') {
      [220, 277.18, 329.63].forEach((f) => {
        const o=ctx.createOscillator(), g=ctx.createGain(); o.type='sawtooth'; o.frequency.setValueAtTime(f,t)
        g.gain.setValueAtTime(0.08,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.25)
        o.connect(g); g.connect(dest); o.start(t); o.stop(t+0.27)
      })
    }
  }

  playNote(freq: number, wave: Wave, duration = 0.3, time?: number) {
    if (!this.ctx || !this.shaper) return
    const ctx = this.ctx
    const t = time ?? ctx.currentTime
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = wave
    o.frequency.setValueAtTime(freq, t)
    g.gain.setValueAtTime(0.18, t)
    g.gain.exponentialRampToValueAtTime(0.001, t + duration)
    o.connect(g); g.connect(this.shaper)
    o.start(t); o.stop(t + duration + 0.02)
  }
}
