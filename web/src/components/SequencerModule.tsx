import { PRESETS, STEPS, type TrackId, type TrackState } from '../audio/engine'

type Props = {
  tracks: TrackState[]
  currentStep: number
  playing: boolean
  bpm: number
  onToggleStep: (id: TrackId, i: number) => void
  onMute: (id: TrackId) => void
  onSolo: (id: TrackId) => void
  onVolume: (id: TrackId, v: number) => void
  onRandomize: () => void
  onPreset: (name: string) => void
  onBpm: (v: number) => void
  onPlay: () => void
  onStop: () => void
}

export function SequencerModule(p: Props) {
  return (
    <section className="panel h-full">
      <div className="panel-head px-3 py-2 flex items-center justify-between gap-2">
        <span>MOD-01 // SECUENCIADOR 6x16</span>
        <span className="text-acid">{p.playing ? '● EN VIVO' : '○ INACTIVO'}</span>
      </div>
      <div className="p-3 space-y-3">
        <div className="flex flex-wrap gap-2 items-center">
          <button className="ctrl px-3 py-1.5 text-xs font-mono" onClick={p.playing ? p.onStop : p.onPlay} style={{ borderColor: p.playing ? '#CCFF00' : '#27272A', color: p.playing ? '#CCFF00' : '#FAFAFA' }}>
            {p.playing ? '■ PARAR' : '▶ REPRODUCIR'}
          </button>
          <label className="flex items-center gap-2 text-xs font-mono text-muted">PPM
            <input type="range" min={70} max={170} value={p.bpm} onChange={e => p.onBpm(+e.target.value)} className="w-28 accent-[#CCFF00]" />
            <span className="text-text w-8">{p.bpm}</span>
          </label>
          <button className="ctrl px-3 py-1.5 text-xs font-mono" onClick={p.onRandomize}>ALEATORIZAR PATRÓN</button>
          <select className="ctrl px-2 py-1.5 text-xs font-mono" defaultValue="" onChange={e => { if (e.target.value) p.onPreset(e.target.value); e.target.value='' }}>
            <option value="">PREAJUSTES</option>
            {Object.keys(PRESETS).map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>

        <div className="overflow-x-auto">
          <div className="min-w-[760px] space-y-1">
            <div className="grid grid-cols-[170px_repeat(16,1fr)] gap-1 items-center">
              <div className="text-[10px] font-mono text-muted">PISTA / M S VOL</div>
              {Array.from({ length: STEPS }).map((_, i) => (
                <div key={i} className={`text-[10px] text-center font-mono ${p.currentStep === i ? 'text-acid' : 'text-muted'}`}>{i+1}</div>
              ))}
            </div>
            {p.tracks.map(tr => (
              <div key={tr.id} className="grid grid-cols-[170px_repeat(16,1fr)] gap-1 items-center">
                <div className="flex items-center gap-1 pr-2">
                  <span className="text-[11px] font-mono w-20 truncate" style={{ color: tr.mute ? '#555' : tr.color }}>{tr.name}</span>
                  <button onClick={() => p.onMute(tr.id)} className={`w-6 h-6 text-[10px] font-mono border ${tr.mute ? 'bg-amber text-black border-amber' : 'border-border text-muted'}`}>M</button>
                  <button onClick={() => p.onSolo(tr.id)} className={`w-6 h-6 text-[10px] font-mono border ${tr.solo ? 'bg-acid text-black border-acid' : 'border-border text-muted'}`}>S</button>
                  <input type="range" min={0} max={100} value={Math.round(tr.volume*100)} onChange={e=>p.onVolume(tr.id, +e.target.value/100)} className="w-12 accent-[#CCFF00]" />
                </div>
                {tr.steps.map((on, i) => (
                  <button key={i} onClick={() => p.onToggleStep(tr.id, i)}
                    className="h-7 border transition-colors"
                    style={{
                      borderColor: p.currentStep === i ? '#CCFF00' : '#27272A',
                      background: on ? (tr.mute ? '#3a3a3a' : tr.color) : '#0d0d10',
                      opacity: tr.mute ? 0.45 : 1,
                    }} />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
