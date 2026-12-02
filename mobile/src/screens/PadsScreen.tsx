import { useRef, useState } from 'react'
import { PanResponder, Pressable, StyleSheet, Text, View } from 'react-native'
import * as Haptics from 'expo-haptics'
import { theme } from '../theme'

const pads = ['KICK','SNARE','HAT','PERC','BASS','STAB','FX1','FX2','VOX']

export function PadsScreen() {
  const [active, setActive] = useState<number | null>(null)
  const [xy, setXy] = useState({ x: 0.5, y: 0.5 })
  const box = useRef({ w: 1, h: 1 })

  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: (e) => updateXY(e.nativeEvent.locationX, e.nativeEvent.locationY),
    onPanResponderMove: (e) => updateXY(e.nativeEvent.locationX, e.nativeEvent.locationY),
  })).current

  function updateXY(lx: number, ly: number) {
    const x = Math.min(1, Math.max(0, lx / box.current.w))
    const y = Math.min(1, Math.max(0, ly / box.current.h))
    setXy({ x, y })
  }

  const freq = Math.round(200 + xy.x * 7800)
  const res = (xy.y * 20).toFixed(1)

  return (
    <View style={s.container}>
      <Text style={s.kicker}>MOD // CONTROLADOR</Text>
      <Text style={s.title}>PADS MPC + XY</Text>

      <View style={s.grid}>
        {pads.map((p, i) => (
          <Pressable key={p} onPressIn={() => { setActive(i); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(()=>{}) }}
            onPressOut={() => setActive(null)}
            style={[s.pad, active === i && s.padActive]}>
            <Text style={[s.padText, active === i && { color: '#09090B' }]}>{p}</Text>
          </Pressable>
        ))}
      </View>

      <View style={s.xyWrap}>
        <View style={s.xyHead}><Text style={s.xyLabel}>PAD XY // FILTRO</Text><Text style={s.xyVal}>{freq}Hz · Q {res}</Text></View>
        <View style={s.xyBox} onLayout={e => { box.current = { w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height } }} {...pan.panHandlers}>
          <View style={[s.crossH, { top: `${xy.y*100}%` }]} />
          <View style={[s.crossV, { left: `${xy.x*100}%` }]} />
          <View style={[s.dot, { left: `${xy.x*100}%`, top: `${xy.y*100}%` }]} />
          <Text style={s.xyHint}>DESLIZA PARA CONTROLAR FRECUENCIA / RESONANCIA</Text>
        </View>
      </View>
    </View>
  )
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.bg, padding: 16, paddingTop: 20 },
  kicker: { color: theme.muted, fontSize: 10, fontFamily: 'monospace', letterSpacing: 2 },
  title: { color: theme.text, fontSize: 28, fontWeight: '800', marginBottom: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  pad: { width: '31.5%', aspectRatio: 1, backgroundColor: theme.panel, borderWidth: 1, borderColor: theme.border, alignItems: 'center', justifyContent: 'center' },
  padActive: { backgroundColor: theme.acid, borderColor: theme.acid },
  padText: { color: theme.text, fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  xyWrap: { flex: 1, minHeight: 180 },
  xyHead: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  xyLabel: { color: theme.muted, fontSize: 10, fontFamily: 'monospace', letterSpacing: 1 },
  xyVal: { color: theme.acid, fontSize: 10, fontFamily: 'monospace' },
  xyBox: { flex: 1, backgroundColor: theme.panel, borderWidth: 1, borderColor: theme.border, overflow: 'hidden' },
  crossH: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: '#27272A' },
  crossV: { position: 'absolute', top: 0, bottom: 0, width: 1, backgroundColor: '#27272A' },
  dot: { position: 'absolute', width: 20, height: 20, marginLeft: -10, marginTop: -10, borderRadius: 10, backgroundColor: theme.acid, borderWidth: 2, borderColor: '#09090B' },
  xyHint: { position: 'absolute', bottom: 8, left: 8, right: 8, color: '#555', fontSize: 9, fontFamily: 'monospace', textAlign: 'center' },
})
