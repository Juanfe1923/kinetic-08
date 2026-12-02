import { motion } from 'framer-motion'
import { WaveBackground } from './WaveBackground'

const metrics = [
  { v: '0ms', l: 'Latencia de servidor' },
  { v: 'DSP', l: 'Audio Web en vivo' },
  { v: '60 FPS', l: 'Lienzo reactivo' },
  { v: 'APK', l: 'Android listo' },
]

const titleWords = ['SONIDO.', 'RITMO.', 'CÓDIGO.']

export function Hero() {
  return (
    <section id="inicio" className="relative pt-28 sm:pt-32 pb-20 px-4 overflow-hidden">
      <WaveBackground intensity={1} />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#09090B]/30 to-[#09090B]" />
      <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-10 items-center relative">
        <div>
          <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} className="inline-flex items-center gap-2 border border-border bg-panel/80 px-3 py-1.5 text-[11px] font-mono text-muted mb-5 backdrop-blur">
            <span className="w-2 h-2 rounded-full bg-acid animate-pulse" /> MOTOR EN VIVO // KINETIC-08
          </motion.div>
          <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-bold leading-[0.95] tracking-tight">
            {titleWords.map((word, i) => (
              <motion.span key={word} initial={{opacity:0, y:30, clipPath:'inset(0 0 100% 0)'}} animate={{opacity:1, y:0, clipPath:'inset(0 0 0% 0)'}}
                transition={{delay: 0.1 + i * 0.12, duration: 0.5}} className={`block ${i===1 ? 'text-acid' : ''}`}>
                {word}
              </motion.span>
            ))}
          </h1>
          <motion.p initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:.5}} className="mt-6 text-muted text-base sm:text-lg max-w-xl leading-relaxed">
            Un ecosistema de síntesis sonora y ritmo en tiempo real construido 100% en el navegador y sincronizado con tu dispositivo Android.
          </motion.p>
          <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:.6}} className="mt-8 flex flex-wrap gap-3">
            <motion.a whileHover={{scale:1.02}} whileTap={{scale:0.98}} href="#estudio" className="bg-acid text-[#09090B] px-5 py-3 font-mono text-sm font-bold hover:brightness-110">Probar Estudio Interactivo</motion.a>
            <motion.a whileHover={{scale:1.02}} whileTap={{scale:0.98}} href="#app-movil" className="border border-border px-5 py-3 font-mono text-sm text-text hover:border-acid hover:text-acid transition-colors">Obtener App Móvil (QR)</motion.a>
          </motion.div>
        </div>

        <motion.div initial={{opacity:0,scale:.98}} animate={{opacity:1,scale:1}} transition={{delay:.2}} className="panel p-4 sm:p-6 relative overflow-hidden backdrop-blur-sm">
          <div className="absolute inset-0 opacity-20" style={{backgroundImage:'radial-gradient(#CCFF00 1px, transparent 1px)', backgroundSize:'18px 18px'}} />
          <div className="relative">
            <div className="flex justify-between items-center text-[11px] font-mono text-muted mb-4">
              <span>VISTA PREVIA // MOTOR DSP</span><span className="text-acid flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-acid animate-pulse"/>SEÑAL ACTIVA</span>
            </div>
            <svg viewBox="0 0 600 180" className="w-full h-auto border border-border bg-[#09090B]/80">
              <defs><linearGradient id="wg" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#CCFF00" stopOpacity="0.5"/><stop offset="100%" stopColor="#CCFF00" stopOpacity="0"/></linearGradient></defs>
              {Array.from({length:12}).map((_,i)=><line key={i} x1={i*55} y1="0" x2={i*55} y2="180" stroke="#1F1F23" />)}
              {Array.from({length:6}).map((_,i)=><line key={i} x1="0" y1={i*36} x2="600" y2={i*36} stroke="#1F1F23" />)}
              <motion.path d="M0,90 C40,90 40,30 80,30 C120,30 120,150 160,150 C200,150 200,50 240,50 C280,50 280,130 320,130 C360,130 360,40 400,40 C440,40 440,140 480,140 C520,140 520,70 560,70 C580,70 590,90 600,90"
                fill="none" stroke="#CCFF00" strokeWidth="2.5" initial={{pathLength:0}} animate={{pathLength:1}} transition={{duration:2, ease:'easeInOut'}} />
              <motion.path d="M0,90 C40,90 40,30 80,30 C120,30 120,150 160,150 C200,150 200,50 240,50 C280,50 280,130 320,130 C360,130 360,40 400,40 C440,40 440,140 480,140 C520,140 520,70 560,70 C580,70 590,90 600,90 L600,180 L0,180 Z"
                fill="url(#wg)" initial={{opacity:0}} animate={{opacity:1}} transition={{delay:1, duration:1}} />
            </svg>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4">
              {metrics.map((m, i) => (
                <motion.div key={m.l} initial={{opacity:0,y:10}} animate={{opacity:1, y:[0,-4,0]}} transition={{opacity:{delay:.4+i*0.08}, y:{delay:.8+i*0.1, duration:3+i*0.3, repeat:Infinity, ease:'easeInOut'}}}
                  className="border border-border bg-[#0d0d10]/90 p-3">
                  <div className="text-acid font-mono font-bold text-lg">{m.v}</div>
                  <div className="text-[10px] font-mono text-muted leading-tight mt-1">{m.l}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
