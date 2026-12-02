import { useState } from 'react'
import { motion } from 'framer-motion'

const items = [
  { t: 'Programación de Audio Web', d: 'Programador con anticipación (lookahead) para secuenciar 6 pistas x 16 pasos con precisión, evitando deriva de tiempo.', c: 'API de Audio Web' },
  { t: 'Animaciones Declarativas', d: 'Transiciones de entrada, hover y estados interactivos con Framer Motion, manteniendo rendimiento y claridad visual.', c: 'Framer Motion' },
  { t: 'Renderizado Canvas 2D', d: 'Visualizador a 60 FPS con modos de forma de onda, espectro FFT y geometría reactiva a bandas de frecuencia.', c: 'Canvas + RAF' },
  { t: 'Diseño Responsivo', d: 'Rejilla Bento adaptable de móvil a escritorio, con tipografía editorial y jerarquía visual clara.', c: 'Tailwind CSS' },
  { t: 'Estado Complejo', d: 'Estado inmutable para pistas, efectos, sesiones y telemetría; persistencia local y exportación/importación JSON.', c: 'React + TypeScript' },
  { t: 'Integración Móvil + QR', d: 'URL absoluta con window.location.origin, entrada editable para IP local y QR de alta legibilidad para descarga APK.', c: 'QR + Expo' },
]

export function SkillsSection() {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <section id="skills" className="px-4 py-20">
      <div className="max-w-7xl mx-auto">
        <p className="text-[11px] font-mono text-acid tracking-[0.2em] mb-2">SUSTENTACIÓN TÉCNICA</p>
        <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight mb-4">Habilidades Frontend y Arquitectura</h2>
        <p className="text-muted max-w-2xl mb-10">Cada módulo aplica conceptos concretos de frontend moderno. Haz clic en una tarjeta para explorar el detalle.</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((it, i) => (
            <motion.button key={it.t} type="button" onClick={() => setOpen(open===i?null:i)} initial={{opacity:0,y:12}} whileInView={{opacity:1,y:0}} viewport={{once:true}}
              className={`panel p-5 text-left transition-colors ${open===i ? 'border-acid/60' : 'hover:border-acid/30'}`}>
              <div className="flex items-center justify-between gap-3 mb-3">
                <span className="text-[10px] font-mono text-acid border border-acid/30 px-2 py-1">{it.c}</span>
                <span className="text-muted font-mono text-xs">{open===i?'−':'+'}</span>
              </div>
              <h3 className="font-display text-lg font-bold mb-2">{it.t}</h3>
              <p className={`text-sm text-muted leading-relaxed ${open===i ? '' : 'line-clamp-2'}`}>{it.d}</p>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  )
}
