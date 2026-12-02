import { motion } from 'framer-motion'
import { useRef } from 'react'

const pillars = [
  { n: '01', title: 'Síntesis Pura en el Navegador', desc: 'El sonido se genera en tiempo real mediante osciladores matemáticos de la API de Audio Web. Sin servidores, sin archivos MP3 externos, sin latencia de red.', tags: ['Osciladores', 'GainNode', 'Filtro Biquad'] },
  { n: '02', title: 'Visualización Reactiva a 60 FPS', desc: 'El motor Canvas 2D transforma las frecuencias de audio (FFT) en gráficos en tiempo real: forma de onda, espectro de barras y geometría reactiva.', tags: ['Canvas 2D', 'AnalyserNode', 'RAF'] },
  { n: '03', title: 'Ecosistema Multiplataforma', desc: 'La experiencia web se conecta con una app móvil nativa Android: mismo lenguaje visual, pads táctiles, pad XY y el mini-juego Pulso Sincro.', tags: ['React Native', 'Expo', 'APK + QR'] },
]

function Card({ p, i }: { p: typeof pillars[number]; i: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const onMove = (e: React.MouseEvent) => {
    const r = ref.current?.getBoundingClientRect(); if (!r) return
    ref.current!.style.setProperty('--mx', `${e.clientX - r.left}px`)
    ref.current!.style.setProperty('--my', `${e.clientY - r.top}px`)
  }
  return (
    <motion.article ref={ref} onMouseMove={onMove} initial={{opacity:0,y:16}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:i*0.08}}
      className="panel p-5 group relative overflow-hidden hover:border-acid/50 transition-colors">
      <div className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity" style={{background:'radial-gradient(220px circle at var(--mx,50%) var(--my,50%), rgba(204,255,0,0.10), transparent 60%)'}} />
      <div className="relative">
        <div className="text-acid font-mono text-sm mb-4">{p.n}</div>
        <h3 className="font-display text-xl font-bold mb-3">{p.title}</h3>
        <p className="text-muted text-sm leading-relaxed mb-5">{p.desc}</p>
        <div className="flex flex-wrap gap-2">{p.tags.map(t => <span key={t} className="text-[10px] font-mono border border-border px-2 py-1 text-muted group-hover:text-acid group-hover:border-acid/40 transition-colors">{t}</span>)}</div>
      </div>
    </motion.article>
  )
}

export function Pillars() {
  return (
    <section id="que-es" className="px-4 py-20 relative overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <motion.p initial={{opacity:0}} whileInView={{opacity:1}} viewport={{once:true}} className="text-[11px] font-mono text-acid tracking-[0.2em] mb-2">ARQUITECTURA DEL PROYECTO</motion.p>
        <motion.h2 initial={{opacity:0,y:16}} whileInView={{opacity:1,y:0}} viewport={{once:true}} className="font-display text-3xl sm:text-5xl font-bold tracking-tight">¿Qué hace KINETIC-08 y cómo funciona?</motion.h2>
        <p className="text-muted mt-4 max-w-2xl mb-10">Tres pilares tecnológicos explican cómo el proyecto convierte código en sonido, visuales y experiencia móvil.</p>
        <div className="grid md:grid-cols-3 gap-4">{pillars.map((p, i) => <Card key={p.n} p={p} i={i} />)}</div>
      </div>
    </section>
  )
}
