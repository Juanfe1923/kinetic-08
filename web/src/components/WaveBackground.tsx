import { useEffect, useRef } from 'react'

export function WaveBackground({ intensity = 1 }: { intensity?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const mouse = useRef({ x: 0.5, y: 0.5 })

  useEffect(() => {
    const c = ref.current; if (!c) return
    const ctx = c.getContext('2d'); if (!ctx) return
    let raf = 0
    const onMove = (e: MouseEvent) => {
      const r = c.getBoundingClientRect()
      mouse.current = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }
    }
    window.addEventListener('mousemove', onMove)
    const draw = (t: number) => {
      raf = requestAnimationFrame(draw)
      const dpr = window.devicePixelRatio || 1
      const w = c.clientWidth, h = c.clientHeight
      c.width = w * dpr; c.height = h * dpr
      ctx.setTransform(dpr,0,0,dpr,0,0)
      ctx.clearRect(0,0,w,h)
      const mx = mouse.current.x, my = mouse.current.y
      for (let layer = 0; layer < 4; layer++) {
        ctx.beginPath()
        const amp = (18 + layer * 10) * intensity * (0.8 + my * 0.6)
        const freq = 0.008 + layer * 0.003 + mx * 0.004
        const speed = t * (0.0006 + layer * 0.00015) * (0.7 + intensity * 0.6)
        const yBase = h * (0.45 + layer * 0.08)
        for (let x = 0; x <= w; x += 4) {
          const y = yBase + Math.sin(x * freq + speed + layer) * amp + Math.sin(x * freq * 0.5 - speed * 1.3) * amp * 0.4
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
        }
        ctx.strokeStyle = `rgba(204,255,0,${0.12 - layer * 0.02})`
        ctx.lineWidth = 1.5
        ctx.stroke()
      }
    }
    raf = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('mousemove', onMove) }
  }, [intensity])

  return <canvas ref={ref} className="absolute inset-0 w-full h-full pointer-events-none" />
}
