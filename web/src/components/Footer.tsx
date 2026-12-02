import { Logo } from './Logo'

export function Footer() {
  return (
    <footer className="px-4 pb-8 pt-10 border-t border-border">
      <div className="max-w-7xl mx-auto grid md:grid-cols-[1fr_auto_auto] gap-8 items-start">
        <div>
          <Logo />
          <p className="text-sm text-muted mt-4 max-w-md leading-relaxed">
            KINETIC-08: ecosistema de síntesis sonora y ritmo en tiempo real. 100% frontend, sin backend.
          </p>
        </div>
        <div>
          <div className="text-[11px] font-mono text-acid mb-3">SECCIONES</div>
          <div className="flex flex-col gap-2 text-sm text-muted">
            <a href="#que-es" className="hover:text-acid">Qué es</a>
            <a href="#estudio" className="hover:text-acid">Estudio en Vivo</a>
            <a href="#skills" className="hover:text-acid">Arquitectura & Skills</a>
            <a href="#app-movil" className="hover:text-acid">App Móvil</a>
          </div>
        </div>
        <div>
          <div className="text-[11px] font-mono text-acid mb-3">STACK</div>
          <div className="text-sm text-muted space-y-1 font-mono">
            <div>React + TypeScript</div><div>Vite + Tailwind CSS</div><div>Web Audio API + Canvas</div><div>Expo / React Native</div>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto mt-8 pt-4 border-t border-border text-[11px] font-mono text-muted flex flex-col sm:flex-row gap-2 justify-between">
        <span>© 2026 KINETIC-08 // PROYECTO ACADÉMICO</span>
        <span>CONSTRUIDO CON FRONTEND SKILLS</span>
      </div>
    </footer>
  )
}
