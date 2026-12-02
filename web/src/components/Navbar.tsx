import { Logo } from './Logo'

type Props = { onInspect: () => void }

export function Navbar({ onInspect }: Props) {
  const link = "text-sm text-muted hover:text-acid transition-colors"
  return (
    <nav className="fixed top-0 inset-x-0 z-40 px-4 pt-3">
      <div className="max-w-7xl mx-auto panel px-4 py-3 flex items-center justify-between gap-4 backdrop-blur-md bg-[#121215]/90">
        <a href="#inicio" aria-label="KINETIC-08 inicio"><Logo /></a>
        <div className="hidden md:flex items-center gap-5 font-mono text-[11px] tracking-wide">
          <a href="#que-es" className={link}>QUÉ ES</a>
          <a href="#estudio" className={link}>ESTUDIO EN VIVO</a>
          <a href="#skills" className={link}>ARQUITECTURA & SKILLS</a>
          <a href="#app-movil" className={link}>APP MÓVIL</a>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onInspect} className="ctrl px-3 py-2 text-[11px] font-mono hover:border-acid hover:text-acid">[VER HABILIDADES]</button>
          <a href="#app-movil" className="hidden sm:inline-block bg-acid text-[#09090B] px-3 py-2 text-[11px] font-mono font-bold hover:brightness-110">DESCARGAR APK</a>
        </div>
      </div>
    </nav>
  )
}
