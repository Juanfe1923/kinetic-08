type Props = { className?: string; showText?: boolean; animated?: boolean }

export function Logo({ className = '', showText = true, animated = true }: Props) {
  const bars = [10, 16, 22, 16, 10]
  return (
    <div className={`inline-flex items-center gap-3 group ${className}`}>
      <svg width="38" height="38" viewBox="0 0 64 64" fill="none" className="shrink-0 transition-transform duration-300 group-hover:scale-105">
        <polygon points="32,4 52,12 60,32 52,52 32,60 12,52 4,32 12,12" stroke="#CCFF00" strokeWidth="2.5" fill="#121215" />
        <polygon points="32,14 44,19 49,32 44,45 32,50 20,45 15,32 20,19" stroke="#27272A" strokeWidth="1.5" fill="none" />
        {bars.map((h, i) => (
          <rect key={i} x={18 + i * 6} y={32 - h / 2} width="3.5" height={h} rx="1" fill="#CCFF00"
            style={animated ? { transformOrigin: `${19.75 + i * 6}px 32px`, animation: `eq ${0.6 + i * 0.12}s ease-in-out ${i * 0.08}s infinite` } : undefined} />
        ))}
      </svg>
      {showText && (
        <div className="leading-none">
          <div className="font-display font-bold tracking-tight text-lg">KINETIC<span className="text-acid">-08</span></div>
          <div className="text-[9px] font-mono text-muted tracking-[0.2em]">AUDIO MODULAR</div>
        </div>
      )}
    </div>
  )
}
