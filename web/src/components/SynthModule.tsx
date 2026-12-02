import { useEffect, useState } from 'react'
import type { ArpMode, Wave } from '../audio/engine'

type Props = {
  wave: Wave; arp: ArpMode; bpm: number;
  onWave: (w: Wave) => void; onArp: (a: ArpMode) => void;
  onNoteOn: (freq: number, key: string) => void;
}

const KEYS: { k: string; note: string; freq: number; sharp?: boolean }[] = [
  {k:'Z',note:'C4',freq:261.63},{k:'S',note:'C#4',freq:277.18,sharp:true},{k:'X',note:'D4',freq:293.66},{k:'D',note:'D#4',freq:311.13,sharp:true},
  {k:'C',note:'E4',freq:329.63},{k:'V',note:'F4',freq:349.23},{k:'G',note:'F#4',freq:369.99,sharp:true},{k:'B',note:'G4',freq:392.00},
  {k:'H',note:'G#4',freq:415.30,sharp:true},{k:'N',note:'A4',freq:440.00},{k:'J',note:'A#4',freq:466.16,sharp:true},{k:'M',note:'B4',freq:493.88},
  {k:'Q',note:'C5',freq:523.25},{k:'2',note:'C#5',freq:554.37,sharp:true},{k:'W',note:'D5',freq:587.33},{k:'3',note:'D#5',freq:622.25,sharp:true},
  {k:'E',note:'E5',freq:659.25},{k:'R',note:'F5',freq:698.46},{k:'5',note:'F#5',freq:739.99,sharp:true},{k:'T',note:'G5',freq:783.99},
  {k:'6',note:'G#5',freq:830.61,sharp:true},{k:'Y',note:'A5',freq:880.00},{k:'7',note:'A#5',freq:932.33,sharp:true},{k:'U',note:'B5',freq:987.77},
]

export function SynthModule({ wave, arp, onWave, onArp, onNoteOn }: Props) {
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const k = e.key.toUpperCase()
      const key = KEYS.find(x => x.k === k)
      if (!key) return
      e.preventDefault()
      setActive(key.k)
      onNoteOn(key.freq, key.k)
    }
    const up = (e: KeyboardEvent) => { if (KEYS.some(x => x.k === e.key.toUpperCase())) setActive(null) }
    window.addEventListener('keydown', down); window.addEventListener('keyup', up)
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up) }
  }, [onNoteOn])

  const naturals = KEYS.filter(k => !k.sharp)

  return (
    <section className="panel h-full">
      <div className="panel-head px-3 py-2">MOD-02 // SINTETIZADOR EN VIVO Y ARPEGIADOR</div>
      <div className="p-3 space-y-3">
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-[11px] font-mono text-muted">ONDA</span>
          {([['sine','SENO'],['sawtooth','SIERRA'],['square','CUADRADA'],['triangle','TRIÁNGULO']] as [Wave,string][]).map(([w,l]) => (
            <button key={w} onClick={()=>onWave(w)} className="px-2 py-1 text-[10px] font-mono border" style={{borderColor:wave===w?'#CCFF00':'#27272A',color:wave===w?'#CCFF00':'#A1A1AA'}}>{l}</button>
          ))}
          <span className="text-[11px] font-mono text-muted ml-2">ARP</span>
          {([['off','APAGADO'],['up','SUBIR'],['down','BAJAR'],['random','ALEATORIO']] as [ArpMode,string][]).map(([a,l]) => (
            <button key={a} onClick={()=>onArp(a)} className="px-2 py-1 text-[10px] font-mono border" style={{borderColor:arp===a?'#CCFF00':'#27272A',color:arp===a?'#CCFF00':'#A1A1AA'}}>{l}</button>
          ))}
        </div>

        <div className="relative border border-border bg-[#0d0d10] p-2 overflow-x-auto">
          <div className="relative min-w-[560px] h-36">
            <div className="flex h-full">
              {naturals.map(k => (
                <button key={k.k} onMouseDown={()=>{setActive(k.k); onNoteOn(k.freq,k.k)}} onMouseUp={()=>setActive(null)} onMouseLeave={()=>active===k.k&&setActive(null)}
                  className="flex-1 border border-border relative" style={{background: active===k.k ? '#CCFF00' : '#FAFAFA'}}>
                  <span className="absolute bottom-1 left-1 text-[9px] font-mono text-black">{k.k}</span>
                </button>
              ))}
            </div>
            <div className="absolute top-0 left-0 right-0 h-20 flex pointer-events-none">
              {naturals.map((n) => {
                const idx = KEYS.indexOf(n)
                const next = KEYS[idx + 1]
                const sharp = next?.sharp ? next : undefined
                return <div key={n.k} className="flex-1 relative">{sharp && <button onMouseDown={()=>{setActive(sharp.k); onNoteOn(sharp.freq,sharp.k)}} onMouseUp={()=>setActive(null)} className="pointer-events-auto absolute -right-[12%] top-0 w-[65%] h-full border border-black z-10" style={{background: active===sharp.k ? '#CCFF00' : '#121215'}}><span className="absolute bottom-1 left-1 text-[8px] font-mono" style={{color: active===sharp.k ? '#000' : '#FAFAFA'}}>{sharp.k}</span></button>}</div>
              })}
            </div>
          </div>
        </div>
        <div className="text-[11px] font-mono text-muted">Teclado PC: Z-M (octava baja) + Q-U (octava alta). Arpegio sincronizado al PPM.</div>
      </div>
    </section>
  )
}
