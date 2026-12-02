type Props = { open: boolean; onClose: () => void }

const skills = [
  ['MOD-01 Secuenciador', 'Programación de audio web de baja latencia (anticipación), estado inmutable en React, silencio/solo/volumen por pista, preajustes y aleatorización.'],
  ['MOD-02 Sintetizador/Arpegio', 'Osciladores de audio web con formas de onda, mapeo de teclado de PC, arpegiador sincronizado al PPM global.'],
  ['MOD-03 Rack de Efectos', 'Grafo DSP: distorsión/saturación, filtro pasa-bajos (corte/resonancia), retardo con retroalimentación/mezcla en tiempo real.'],
  ['MOD-04 Visualizador', 'Lienzo a 60fps con requestAnimationFrame, AnalyserNode FFT/forma de onda y geometría reactiva a bandas de frecuencia.'],
  ['MOD-05 Sesiones', 'Persistencia en localStorage, exportar/importar JSON, consola de telemetría de eventos del motor de audio.'],
  ['MOD-06 QR/APK', 'URL absoluta con window.location.origin, validación http/https, entrada controlada para IP local y QR de alta legibilidad.'],
  ['Arquitectura', 'Componentes modulares, tipado estricto en TypeScript, estado elevado en App, diseño de rejilla Bento adaptable y accesible.'],
]

export function SkillsModal({ open, onClose }: Props) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={onClose}>
      <div className="panel max-w-2xl w-full max-h-[80vh] overflow-auto" onClick={e => e.stopPropagation()}>
        <div className="panel-head px-4 py-3 flex justify-between items-center">
          <span>[VER HABILIDADES] // ARQUITECTURA TÉCNICA</span>
          <button className="ctrl px-2 py-1 text-xs font-mono" onClick={onClose}>CERRAR</button>
        </div>
        <div className="p-4 space-y-3">
          {skills.map(([k, v]) => (
            <div key={k} className="border border-border p-3">
              <div className="text-xs font-mono text-acid mb-1">{k}</div>
              <div className="text-sm text-muted leading-relaxed">{v}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
