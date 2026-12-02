type Props = {
  cutoff: number; resonance: number; delayTime: number; delayFeedback: number; drive: number;
  onChange: (patch: Partial<{cutoff:number;resonance:number;delayTime:number;delayFeedback:number;drive:number}>) => void;
}

function Knob({ label, value, min, max, step, unit, onChange }: {label:string; value:number; min:number; max:number; step:number; unit:string; onChange:(v:number)=>void}) {
  return (
    <label className="block">
      <div className="flex justify-between text-[11px] font-mono text-muted mb-1"><span>{label}</span><span className="text-text">{value}{unit}</span></div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(+e.target.value)} className="w-full accent-[#CCFF00]" />
    </label>
  )
}

export function FxModule({ cutoff, resonance, delayTime, delayFeedback, drive, onChange }: Props) {
  return (
    <section className="panel h-full">
      <div className="panel-head px-3 py-2">MOD-03 // RACK DE EFECTOS MAESTRO</div>
      <div className="p-3 grid gap-4">
        <div className="border border-border p-3">
          <div className="text-[11px] font-mono text-acid mb-2">FILTRO PASA-BAJOS</div>
          <div className="grid gap-3">
            <Knob label="CORTE" value={cutoff} min={200} max={12000} step={10} unit="Hz" onChange={v=>onChange({cutoff:v})} />
            <Knob label="RESONANCIA" value={resonance} min={0} max={20} step={0.1} unit="" onChange={v=>onChange({resonance:v})} />
          </div>
        </div>
        <div className="border border-border p-3">
          <div className="text-[11px] font-mono text-acid mb-2">RETARDO / ECO ESTÉREO</div>
          <div className="grid gap-3">
            <Knob label="TIEMPO" value={delayTime} min={0} max={0.8} step={0.01} unit="s" onChange={v=>onChange({delayTime:v})} />
            <Knob label="RETROALIM." value={delayFeedback} min={0} max={0.85} step={0.01} unit="" onChange={v=>onChange({delayFeedback:v})} />
          </div>
        </div>
        <div className="border border-border p-3">
          <div className="text-[11px] font-mono text-acid mb-2">TRITURADOR DE BITS / SATURACIÓN</div>
          <Knob label="SATURACIÓN" value={drive} min={0} max={1} step={0.01} unit="" onChange={v=>onChange({drive:v})} />
        </div>
      </div>
    </section>
  )
}
