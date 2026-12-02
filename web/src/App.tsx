import { useCallback, useEffect, useRef, useState } from 'react'
import { AudioEngine, PRESETS, STEPS, TRACKS, type ArpMode, type TrackId, type TrackState, type Wave } from './audio/engine'
import { Navbar } from './components/Navbar'
import { Hero } from './components/Hero'
import { Marquee } from './components/Marquee'
import { Pillars } from './components/Pillars'
import { SequencerModule } from './components/SequencerModule'
import { SynthModule } from './components/SynthModule'
import { FxModule } from './components/FxModule'
import { VisualizerModule } from './components/VisualizerModule'
import { SessionModule } from './components/SessionModule'
import { SkillsSection } from './components/SkillsSection'
import { MobileSection } from './components/MobileSection'
import { Footer } from './components/Footer'
import { SkillsModal } from './components/SkillsModal'

function defaultTracks(): TrackState[] {
  return TRACKS.map(t => ({
    ...t,
    steps: Array.from({ length: STEPS }, (_, i) => (PRESETS['TECNO OSCURO'][t.id] || []).includes(i)),
    mute: false, solo: false, volume: 0.8,
  }))
}

function loadSessions(): string[] {
  try { return JSON.parse(localStorage.getItem('k8_sessions_index') || '[]') } catch { return [] }
}

export default function App() {
  const engineRef = useRef<AudioEngine | null>(null)
  if (!engineRef.current) engineRef.current = new AudioEngine()
  const engine = engineRef.current

  const [tracks, setTracks] = useState<TrackState[]>(defaultTracks)
  const [bpm, setBpm] = useState(128)
  const [playing, setPlaying] = useState(false)
  const [currentStep, setCurrentStep] = useState(-1)
  const [cutoff, setCutoff] = useState(8000)
  const [resonance, setResonance] = useState(1)
  const [delayTime, setDelayTime] = useState(0.22)
  const [delayFeedback, setDelayFeedback] = useState(0.2)
  const [drive, setDrive] = useState(0.12)
  const [wave, setWave] = useState<Wave>('sawtooth')
  const [arp, setArp] = useState<ArpMode>('off')
  const [logs, setLogs] = useState<string[]>(['[SIS] KINETIC-08 listo.'])
  const [sessions, setSessions] = useState<string[]>(loadSessions)
  const [skillsOpen, setSkillsOpen] = useState(false)
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null)

  const tracksRef = useRef(tracks); tracksRef.current = tracks
  const bpmRef = useRef(bpm); bpmRef.current = bpm
  const playingRef = useRef(false)
  const stepRef = useRef(0)
  const nextTimeRef = useRef(0)
  const timerRef = useRef<number | null>(null)
  const arpRef = useRef<ArpMode>(arp); arpRef.current = arp
  const heldNotesRef = useRef<number[]>([])
  const arpIndexRef = useRef(0)

  const log = useCallback((msg: string) => {
    const t = new Date().toLocaleTimeString()
    setLogs(l => [`[${t}] ${msg}`, ...l].slice(0, 60))
  }, [])

  useEffect(() => { engine.ensure().then(() => setAnalyser(engine.analyser)) }, [engine])
  useEffect(() => { engine.setFilter(cutoff, resonance) }, [engine, cutoff, resonance])
  useEffect(() => { engine.setDelay(delayTime, delayFeedback) }, [engine, delayTime, delayFeedback])
  useEffect(() => { engine.setDrive(drive) }, [engine, drive])
  useEffect(() => { tracks.forEach(t => engine.setTrackVolume(t.id, t.mute ? 0 : t.volume)) }, [engine, tracks])

  const schedule = useCallback(() => {
    const ctx = engine.ctx; if (!ctx) return
    const secPerStep = 60 / bpmRef.current / 4
    while (nextTimeRef.current < ctx.currentTime + 0.1) {
      const step = stepRef.current
      const t = nextTimeRef.current
      const trs = tracksRef.current
      const anySolo = trs.some(x => x.solo)
      trs.forEach(tr => {
        const audible = !tr.mute && (!anySolo || tr.solo)
        if (audible && tr.steps[step]) engine.playTrack(tr.id, t)
      })
      const arpMode = arpRef.current
      const held = heldNotesRef.current
      if (arpMode !== 'off' && held.length > 0) {
        let idx = arpIndexRef.current % held.length
        if (arpMode === 'down') idx = (held.length - 1 - (arpIndexRef.current % held.length))
        if (arpMode === 'random') idx = Math.floor(Math.random() * held.length)
        engine.playNote(held[idx], wave, secPerStep * 0.9, t)
        arpIndexRef.current++
      }
      const uiStep = step
      setTimeout(() => { if (playingRef.current) setCurrentStep(uiStep) }, Math.max(0, (t - ctx.currentTime) * 1000))
      nextTimeRef.current += secPerStep
      stepRef.current = (step + 1) % STEPS
    }
  }, [engine, wave])

  const start = useCallback(async () => {
    await engine.ensure(); setAnalyser(engine.analyser)
    const ctx = engine.ctx!
    stepRef.current = 0; nextTimeRef.current = ctx.currentTime + 0.05; arpIndexRef.current = 0
    setPlaying(true); playingRef.current = true
    if (timerRef.current) clearInterval(timerRef.current)
    timerRef.current = window.setInterval(schedule, 25)
    log('[SEC] Reproducción iniciada')
  }, [engine, schedule, log])

  const stop = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current)
    timerRef.current = null; setPlaying(false); playingRef.current = false; setCurrentStep(-1)
    log('[SEC] Reproducción detenida')
  }, [log])

  useEffect(() => () => { if (timerRef.current) clearInterval(timerRef.current) }, [])

  const toggleStep = (id: TrackId, i: number) => setTracks(ts => ts.map(t => t.id !== id ? t : { ...t, steps: t.steps.map((v,idx)=>idx===i?!v:v) }))
  const onMute = (id: TrackId) => { setTracks(ts=>ts.map(t=>t.id===id?{...t,mute:!t.mute}:t)); log(`[SEC] Silencio alternado: ${id}`) }
  const onSolo = (id: TrackId) => { setTracks(ts=>ts.map(t=>t.id===id?{...t,solo:!t.solo}:t)); log(`[SEC] Solo alternado: ${id}`) }
  const onVolume = (id: TrackId, v: number) => { setTracks(ts=>ts.map(t=>t.id===id?{...t,volume:v}:t)) }
  const onRandomize = () => { setTracks(ts => ts.map(t => ({ ...t, steps: Array.from({length:STEPS}, () => Math.random() < 0.28) }))); log('[SEC] Patrón aleatorio generado') }
  const onPreset = (name: string) => { const p = PRESETS[name]; if(!p) return; setTracks(ts => ts.map(t => ({ ...t, steps: Array.from({length:STEPS}, (_,i)=>(p[t.id]||[]).includes(i)) }))); log(`[SEC] Preset cargado: ${name}`) }
  const onBpm = (v:number) => { setBpm(v); log(`[SEC] PPM ${v}`) }

  const onFxChange = (patch: any) => {
    if (patch.cutoff !== undefined) { setCutoff(patch.cutoff); log(`[DSP] Corte de filtro ${patch.cutoff}Hz`) }
    if (patch.resonance !== undefined) { setResonance(patch.resonance); log(`[DSP] Resonancia ${patch.resonance}`) }
    if (patch.delayTime !== undefined) { setDelayTime(patch.delayTime); log(`[DSP] Tiempo de retardo ${patch.delayTime}s`) }
    if (patch.delayFeedback !== undefined) { setDelayFeedback(patch.delayFeedback); log(`[DSP] Retroalimentación ${patch.delayFeedback}`) }
    if (patch.drive !== undefined) { setDrive(patch.drive); log(`[DSP] Saturación ${patch.drive}`) }
  }

  const onNoteOn = useCallback(async (freq: number, key: string) => {
    await engine.ensure(); setAnalyser(engine.analyser)
    heldNotesRef.current = [...heldNotesRef.current.filter(f=>f!==freq), freq].slice(-4)
    if (arpRef.current === 'off') engine.playNote(freq, wave)
    log(`[SIN] Nota ${key} ${freq.toFixed(1)}Hz ${wave}`)
  }, [engine, wave, log])

  const saveSession = (name: string) => {
    const data = { name, tracks, bpm, cutoff, resonance, delayTime, delayFeedback, drive, wave, arp }
    localStorage.setItem(`k8_session_${name}`, JSON.stringify(data))
    const idx = Array.from(new Set([name, ...loadSessions()]))
    localStorage.setItem('k8_sessions_index', JSON.stringify(idx))
    setSessions(idx); log(`[SES] Guardado: ${name}`)
  }
  const loadSession = (name: string) => {
    try {
      const raw = localStorage.getItem(`k8_session_${name}`); if(!raw) return
      const d = JSON.parse(raw)
      if (d.tracks) setTracks(d.tracks)
      if (d.bpm) setBpm(d.bpm)
      if (d.cutoff) setCutoff(d.cutoff)
      if (d.resonance !== undefined) setResonance(d.resonance)
      if (d.delayTime !== undefined) setDelayTime(d.delayTime)
      if (d.delayFeedback !== undefined) setDelayFeedback(d.delayFeedback)
      if (d.drive !== undefined) setDrive(d.drive)
      if (d.wave) setWave(d.wave)
      if (d.arp) setArp(d.arp)
      log(`[SES] Cargado: ${name}`)
    } catch { log(`[SES] Error al cargar: ${name}`) }
  }
  const deleteSession = (name: string) => {
    localStorage.removeItem(`k8_session_${name}`)
    const idx = loadSessions().filter(s=>s!==name)
    localStorage.setItem('k8_sessions_index', JSON.stringify(idx))
    setSessions(idx); log(`[SES] Eliminado: ${name}`)
  }
  const exportJSON = () => {
    const data = { app:'KINETIC-08', tracks, bpm, cutoff, resonance, delayTime, delayFeedback, drive, wave, arp }
    const blob = new Blob([JSON.stringify(data, null, 2)], {type:'application/json'})
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'kinetic-08-session.json'; a.click()
    URL.revokeObjectURL(a.href); log('[SES] JSON exportado')
  }
  const importJSON = (json: string) => {
    try {
      const d = JSON.parse(json)
      if (d.tracks) setTracks(d.tracks)
      if (d.bpm) setBpm(d.bpm)
      if (d.cutoff) setCutoff(d.cutoff)
      if (d.resonance !== undefined) setResonance(d.resonance)
      if (d.delayTime !== undefined) setDelayTime(d.delayTime)
      if (d.delayFeedback !== undefined) setDelayFeedback(d.delayFeedback)
      if (d.drive !== undefined) setDrive(d.drive)
      if (d.wave) setWave(d.wave)
      if (d.arp) setArp(d.arp)
      log('[SES] JSON importado')
    } catch { log('[SES] Error al importar: JSON inválido') }
  }

  return (
    <div className="min-h-screen bg-bg text-text">
      <Navbar onInspect={() => setSkillsOpen(true)} />
      <main>
        <Hero />
        <Marquee />
        <Pillars />

        <section id="estudio" className="px-4 py-20 border-y border-border bg-[#0b0b0e]">
          <div className="max-w-7xl mx-auto">
            <p className="text-[11px] font-mono text-acid tracking-[0.2em] mb-2">ESTUDIO EN VIVO</p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight mb-4">Workstation Audiovisual</h2>
            <p className="text-muted max-w-2xl mb-8">Interactúa con los 6 módulos en tiempo real. Todo funciona en tu navegador con la API de Audio Web, Canvas y almacenamiento local.</p>

            <div className="grid gap-3 xl:grid-cols-12">
              <div className="xl:col-span-8"><SequencerModule tracks={tracks} currentStep={currentStep} playing={playing} bpm={bpm}
                onToggleStep={toggleStep} onMute={onMute} onSolo={onSolo} onVolume={onVolume} onRandomize={onRandomize}
                onPreset={onPreset} onBpm={onBpm} onPlay={start} onStop={stop} /></div>
              <div className="xl:col-span-4"><FxModule cutoff={cutoff} resonance={resonance} delayTime={delayTime} delayFeedback={delayFeedback} drive={drive} onChange={onFxChange} /></div>
              <div className="xl:col-span-7"><SynthModule wave={wave} arp={arp} bpm={bpm} onWave={(w)=>{setWave(w); log(`[SIN] Onda ${w}`)}} onArp={(a)=>{setArp(a); arpIndexRef.current=0; log(`[ARP] Modo ${a}`)}} onNoteOn={onNoteOn} /></div>
              <div className="xl:col-span-5"><VisualizerModule analyser={analyser} /></div>
              <div className="xl:col-span-12"><SessionModule logs={logs} sessions={sessions} onSave={saveSession} onLoad={loadSession} onDelete={deleteSession} onExport={exportJSON} onImport={importJSON} /></div>
            </div>
          </div>
        </section>

        <SkillsSection />
        <MobileSection />
      </main>
      <Footer />
      <SkillsModal open={skillsOpen} onClose={() => setSkillsOpen(false)} />
    </div>
  )
}
