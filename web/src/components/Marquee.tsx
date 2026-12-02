export function Marquee() {
  const text = 'WEB AUDIO API // 44.1KHZ DSP // CERO BACKEND // 60FPS CANVAS // APK ANDROID LISTO // '
  return (
    <div className="border-y border-border bg-[#0d0d10] py-3 overflow-hidden">
      <div className="flex whitespace-nowrap animate-[marquee_22s_linear_infinite] font-mono text-[11px] tracking-[0.2em] text-muted">
        <span className="pr-4">{text.repeat(4)}</span>
        <span className="pr-4" aria-hidden>{text.repeat(4)}</span>
      </div>
    </div>
  )
}
