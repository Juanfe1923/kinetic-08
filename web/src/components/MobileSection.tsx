import { useEffect, useMemo, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { APK_LS_KEY, APK_PATH, buildUrlFromIp, getEnvApkUrl, getInitialApkUrl, isLocalHost } from '../utils/apkUrlResolver'

type ApkStatus = 'checking' | 'ready' | 'missing'

export function MobileSection() {
  const envUrl = useMemo(() => getEnvApkUrl(), [])
  const localhost = useMemo(() => isLocalHost(), [])
  const [customInput, setCustomInput] = useState(() => (typeof window !== 'undefined' ? localStorage.getItem(APK_LS_KEY) || '' : ''))
  const [apkUrl, setApkUrl] = useState(() => getInitialApkUrl())
  const [status, setStatus] = useState<ApkStatus>('checking')
  const [copied, setCopied] = useState(false)

  const effectiveUrl = envUrl || apkUrl
  const canShowQr = /^https?:\/\//i.test(effectiveUrl)

  useEffect(() => {
    let alive = true
    const check = async () => {
      setStatus('checking')
      try {
        // Check local public file path (relative to app base) for presence.
        const res = await fetch(`${import.meta.env.BASE_URL}${APK_PATH}`, { method: 'HEAD', cache: 'no-store' })
        const type = (res.headers.get('content-type') || '').toLowerCase()
        const ok = res.ok && !type.includes('text/html')
        if (alive) setStatus(ok ? 'ready' : 'missing')
      } catch {
        if (alive) setStatus('missing')
      }
    }
    check()
    return () => { alive = false }
  }, [])

  const applyCustom = (value: string) => {
    setCustomInput(value)
    localStorage.setItem(APK_LS_KEY, value)
    const built = buildUrlFromIp(value)
    if (built) setApkUrl(built)
  }

  const copyUrl = async () => {
    if (!canShowQr) return
    try { await navigator.clipboard.writeText(effectiveUrl); setCopied(true); setTimeout(() => setCopied(false), 1500) } catch {}
  }

  return (
    <section id="app-movil" className="px-4 py-20">
      <div className="max-w-7xl mx-auto">
        <p className="text-[11px] font-mono text-acid tracking-[0.2em] mb-2">ECOSISTEMA MÓVIL</p>
        <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight mb-4">App Móvil + Descarga por QR</h2>
        <p className="text-muted max-w-2xl mb-10">Lleva KINETIC-08 a tu Android. Misma estética sigilo oscuro, pads táctiles y el mini-juego Pulso Sincro.</p>

        <div className="grid lg:grid-cols-[1fr_380px] gap-4 items-start">
          <div className="panel p-6">
            <div className="mx-auto max-w-[260px] border border-border bg-[#09090B] rounded-[2rem] p-3">
              <div className="border border-border rounded-[1.5rem] overflow-hidden bg-[#121215]">
                <div className="px-4 py-3 border-b border-border flex items-center justify-between">
                  <span className="font-mono text-[10px] text-acid">KINETIC-08</span>
                  <span className="font-mono text-[10px] text-muted">ANDROID</span>
                </div>
                <div className="p-4 space-y-3">
                  <div className="text-xs font-mono text-muted">PULSO SINCRO</div>
                  <div className="grid grid-cols-4 gap-1">
                    {Array.from({length:12}).map((_,i)=><div key={i} className={`h-8 border border-border ${[1,6,10].includes(i)?'bg-acid':'bg-[#0d0d10]'}`} />)}
                  </div>
                  <div className="h-2 bg-[#1f1f23] border border-border"><div className="h-full w-2/3 bg-acid" /></div>
                  <div className="flex justify-between text-[10px] font-mono"><span className="text-muted">PUNTOS</span><span className="text-acid">2450</span></div>
                </div>
              </div>
            </div>
            <ul className="mt-6 space-y-2 text-sm text-muted">
              <li>• 9 pads MPC con vibración háptica y respuesta visual.</li>
              <li>• Pad XY táctil para frecuencia y resonancia en tiempo real.</li>
              <li>• Pulso Sincro: 90/120/145 PPM, combos x2/x4/x8, energía, PERFECTO/BIEN.</li>
              <li>• Récord máximo guardado localmente en el dispositivo.</li>
            </ul>
          </div>

          <div className="panel p-5">
            <div className="panel-head -mx-5 -mt-5 px-4 py-2 mb-4">DESCARGA QR REAL</div>

            <div className={`mb-3 border px-3 py-2 text-[11px] font-mono ${status === 'ready' ? 'border-acid/50 text-acid' : 'border-amber/60 text-amber'}`}>
              {status === 'checking' ? '[ESTADO: VERIFICANDO APK...]' : status === 'ready' ? '[ESTADO: APK LISTO PARA DESCARGA]' : '[ESTADO: APK NO ENCONTRADO EN /public/downloads/]'}
            </div>
            {status === 'missing' && (
              <div className="mb-3 text-[11px] font-mono text-muted border border-border p-2 bg-[#0d0d10]">
                Coloca el archivo compilado en: <span className="text-text">web/public/downloads/kinetic-08.apk</span>
              </div>
            )}

            {localhost && !envUrl && !/^https?:\/\//i.test(apkUrl) && (
              <div className="mb-3 border border-amber/60 bg-amber/10 p-3 text-xs text-amber leading-relaxed">
                Estás en modo <b>localhost</b>. Abre la web usando tu IP de red (<code>http://192.168.X.X:5173</code>) o pega abajo tu IP / enlace público para activar el QR.
              </div>
            )}

            {!envUrl && (
              <div className="mb-3">
                <label className="block text-[11px] font-mono text-muted mb-1">IP LOCAL O URL PÚBLICA (se guarda en este navegador)</label>
                <input value={customInput} onChange={e => applyCustom(e.target.value)} placeholder="192.168.1.15:5173 o https://..." className="ctrl w-full px-3 py-2 text-xs font-mono" />
                <p className="text-[10px] text-muted mt-1 font-mono">Si escribes solo IP/puerto, se genera: http://IP:PUERTO/downloads/kinetic-08.apk</p>
              </div>
            )}

            <div className="mb-3 flex justify-center">
              {canShowQr ? (
                <div className="relative bg-white p-4 border border-[#27272A] overflow-hidden">
                  <QRCodeSVG value={effectiveUrl} size={200} bgColor="#FFFFFF" fgColor="#09090B" level="H" includeMargin={false} />
                  <div className="absolute left-3 right-3 h-0.5 bg-acid/70 shadow-[0_0_8px_#CCFF00]" style={{animation:'scan 2.4s linear infinite alternate'}} />
                </div>
              ) : (
                <div className="w-[232px] h-[232px] border border-dashed border-amber/60 bg-[#0d0d10] flex items-center justify-center text-center p-4 text-xs font-mono text-amber">
                  QR desactivado en localhost. Usa tu IP de red o una URL pública.
                </div>
              )}
            </div>

            <label className="block text-[11px] font-mono text-muted mb-1">URL ACTIVA DEL APK</label>
            <div className="flex gap-2 mb-3">
              <input value={effectiveUrl} readOnly className="ctrl w-full px-3 py-2 text-[11px] font-mono text-muted" />
              <button onClick={copyUrl} disabled={!canShowQr} className="ctrl px-3 py-2 text-[11px] font-mono disabled:opacity-40">{copied ? 'COPIADO' : 'COPIAR'}</button>
            </div>

            <a href={canShowQr ? effectiveUrl : undefined} download="kinetic-08.apk" className={`block px-4 py-3 text-center text-xs font-mono font-bold ${canShowQr ? 'bg-acid text-[#09090B] hover:brightness-110' : 'bg-[#27272A] text-muted pointer-events-none'}`}>
              DESCARGAR APK
            </a>

            <div className="mt-3 text-[10px] font-mono text-muted">
              Ruta del archivo: <span className="text-text">web/public/downloads/kinetic-08.apk</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
