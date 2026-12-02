import { useEffect, useRef, useState } from 'react'

type Props = { analyser: AnalyserNode | null }
type Mode = 'wave' | 'fft' | 'geo'

export function VisualizerModule({ analyser }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [mode, setMode] = useState<Mode>('wave')

  useEffect(() => {
    const c = canvasRef.current; if (!c) return
    const ctx = c.getContext('2d'); if (!ctx) return
    let raf = 0
    const draw = () => {
      raf = requestAnimationFrame(draw)
      const dpr = window.devicePixelRatio || 1
      const w = c.clientWidth, h = c.clientHeight
      c.width = w * dpr; c.height = h * dpr
      ctx.setTransform(dpr,0,0,dpr,0,0)
      ctx.fillStyle = '#09090B'; ctx.fillRect(0,0,w,h)
      ctx.strokeStyle = '#1F1F23'; ctx.lineWidth = 1
      for (let x=0;x<w;x+=24){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke()}
      for (let y=0;y<h;y+=24){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}

      if (!analyser) { ctx.strokeStyle='#CCFF00'; ctx.beginPath(); ctx.moveTo(0,h/2); ctx.lineTo(w,h/2); ctx.stroke(); return }

      if (mode === 'wave') {
        const data = new Uint8Array(analyser.fftSize)
        analyser.getByteTimeDomainData(data)
        ctx.strokeStyle = '#CCFF00'; ctx.lineWidth = 2; ctx.beginPath()
        const slice = w / data.length
        for (let i=0;i<data.length;i++){ const y=(data[i]/128)*h/2; i?ctx.lineTo(i*slice,y):ctx.moveTo(0,y) }
        ctx.stroke()
      } else if (mode === 'fft') {
        const data = new Uint8Array(analyser.frequencyBinCount)
        analyser.getByteFrequencyData(data)
        const bars = 64; const bw = w / bars
        for (let i=0;i<bars;i++){
          const v = data[Math.floor(i*data.length/bars)] / 255
          const bh = v * (h-10)
          ctx.fillStyle = v > 0.85 ? '#F59E0B' : '#CCFF00'
          ctx.fillRect(i*bw+1, h-bh, bw-2, bh)
        }
      } else {
        const freq = new Uint8Array(analyser.frequencyBinCount)
        analyser.getByteFrequencyData(freq)
        const low = avg(freq,0,10)/255, mid=avg(freq,10,60)/255, hi=avg(freq,60,180)/255
        const cx=w/2, cy=h/2, base=Math.min(w,h)*0.22
        ctx.strokeStyle='#CCFF00'; ctx.lineWidth=1.5
        for(let ring=0;ring<4;ring++){
          const r = base + ring*18 + low*30
          ctx.beginPath()
          for(let i=0;i<=48;i++){
            const a=(i/48)*Math.PI*2
            const wob = Math.sin(a*6 + performance.now()/300)*(mid*18) + Math.cos(a*3)*(hi*10)
            const rr=r+wob
            const x=cx+Math.cos(a)*rr, y=cy+Math.sin(a)*rr*0.7
            i?ctx.lineTo(x,y):ctx.moveTo(x,y)
          }
          ctx.stroke()
        }
        ctx.fillStyle='#F59E0B'; ctx.beginPath(); ctx.arc(cx,cy,4+low*10,0,Math.PI*2); ctx.fill()
      }
    }
    draw()
    return () => cancelAnimationFrame(raf)
  }, [analyser, mode])

  return (
    <section className="panel h-full">
      <div className="panel-head px-3 py-2 flex items-center justify-between gap-2">
        <span>MOD-04 // LIENZO REACTIVO AL AUDIO</span>
        <div className="flex gap-1">
          {([['wave','FORMA DE ONDA'],['fft','ESPECTRO FFT'],['geo','GEOMETRÍA']] as const).map(([m,l])=>(
            <button key={m} onClick={()=>setMode(m)} className="px-2 py-1 text-[10px] border font-mono" style={{borderColor:mode===m?'#CCFF00':'#27272A',color:mode===m?'#CCFF00':'#A1A1AA'}}>{l}</button>
          ))}
        </div>
      </div>
      <div className="p-3"><canvas ref={canvasRef} className="w-full h-56 border border-border bg-[#09090B]" /></div>
    </section>
  )
}

function avg(arr: Uint8Array, from: number, to: number) {
  let s=0, n=0; for(let i=from;i<Math.min(to,arr.length);i++){s+=arr[i];n++} return n?s/n:0
}
