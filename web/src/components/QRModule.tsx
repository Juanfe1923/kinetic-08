import { useMemo, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'

function getAbsoluteApkUrl() {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173'
  return `${origin}/downloads/kinetic-08.apk`
}

export function QRModule() {
  const initial = useMemo(() => getAbsoluteApkUrl(), [])
  const [url, setUrl] = useState(initial)
  const valid = /^https?:\/\//i.test(url.trim())
  const qr = valid ? url.trim() : initial

  return (
    <section className="panel h-full">
      <div className="panel-head px-3 py-2">MOD-06 // COMPAÑERO MÓVIL Y APK</div>
      <div className="p-3 grid gap-3 md:grid-cols-[1fr_auto] items-start">
        <div>
          <p className="text-xs text-muted font-mono leading-relaxed mb-3">
            QR de alta legibilidad (blanco #FFFFFF / módulos #09090B). URL absoluta generada con <span className="text-acid">window.location.origin</span>.
            Edita la IP local para pruebas en la misma Wi-Fi.
          </p>
          <label className="block text-[11px] font-mono text-muted mb-1">URL ABSOLUTA APK (EDITABLE EN VIVO)</label>
          <input value={url} onChange={e => setUrl(e.target.value)} className="ctrl w-full px-3 py-2 text-xs font-mono" />
          <p className="text-[11px] mt-2 font-mono" style={{ color: valid ? '#CCFF00' : '#F59E0B' }}>
            {valid ? 'URL válida http/https' : 'Debe iniciar con http:// o https://'}
          </p>
          <a href={qr} download className="inline-block mt-3 px-3 py-2 text-xs font-mono border border-acid text-acid hover:bg-acid hover:text-black transition-colors">DESCARGAR APK</a>
        </div>
        <div className="bg-white p-3 border border-[#27272A] justify-self-center">
          <QRCodeSVG value={qr} size={170} bgColor="#FFFFFF" fgColor="#09090B" includeMargin={false} />
        </div>
      </div>
    </section>
  )
}
