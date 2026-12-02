import { useRef } from 'react'

type Props = {
  logs: string[]
  sessions: string[]
  onSave: (name: string) => void
  onLoad: (name: string) => void
  onDelete: (name: string) => void
  onExport: () => void
  onImport: (json: string) => void
}

export function SessionModule({ logs, sessions, onSave, onLoad, onDelete, onExport, onImport }: Props) {
  const nameRef = useRef<HTMLInputElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  return (
    <section className="panel h-full">
      <div className="panel-head px-3 py-2">MOD-05 // SESIONES Y PARCHES</div>
      <div className="p-3 grid gap-3">
        <div className="flex gap-2">
          <input ref={nameRef} placeholder="Nombre de sesión" className="ctrl px-2 py-1.5 text-xs font-mono flex-1" />
          <button className="ctrl px-3 py-1.5 text-xs font-mono text-acid border-acid" onClick={() => { const n=nameRef.current?.value.trim(); if(n){onSave(n); if(nameRef.current) nameRef.current.value=''} }}>GUARDAR</button>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="ctrl px-2 py-1 text-[11px] font-mono" onClick={onExport}>EXPORTAR JSON</button>
          <button className="ctrl px-2 py-1 text-[11px] font-mono" onClick={() => fileRef.current?.click()}>IMPORTAR JSON</button>
          <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={async e => {
            const f = e.target.files?.[0]; if (!f) return
            const text = await f.text(); onImport(text); e.target.value=''
          }} />
        </div>

        <div className="border border-border p-2 max-h-24 overflow-auto">
          <div className="text-[10px] font-mono text-muted mb-1">SESIONES GUARDADAS</div>
          {sessions.length === 0 && <div className="text-[11px] text-muted font-mono">— ninguna —</div>}
          {sessions.map(s => (
            <div key={s} className="flex items-center justify-between gap-2 text-[11px] font-mono py-0.5">
              <button className="text-acid hover:underline text-left truncate" onClick={() => onLoad(s)}>{s}</button>
              <button className="text-amber" onClick={() => onDelete(s)}>BORRAR</button>
            </div>
          ))}
        </div>

        <div className="border border-border bg-[#0b0b0d] p-2 h-36 overflow-auto font-mono text-[10px] leading-relaxed">
          <div className="text-muted mb-1">TELEMETRÍA // CONSOLA EN VIVO</div>
          {logs.map((l, i) => <div key={i} className="text-[#cfcfcf]"><span className="text-muted">{l}</span></div>)}
        </div>
      </div>
    </section>
  )
}
