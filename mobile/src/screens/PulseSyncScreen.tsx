import { useCallback, useEffect, useRef, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import * as Haptics from 'expo-haptics'
import { theme } from '../theme'

type Note = { id: number; lane: number; y: number; hit: boolean }
type Diff = { label: string; bpm: number; speed: number; spawn: number }
const DIFFS: Diff[] = [
  { label: '90 PPM', bpm: 90, speed: 0.009, spawn: 850 },
  { label: '120 PPM', bpm: 120, speed: 0.012, spawn: 650 },
  { label: '145 PPM', bpm: 145, speed: 0.015, spawn: 520 },
]
const HS_KEY = 'kinetic08_pulsesync_hs'

export function PulseSyncScreen() {
  const [diffIdx, setDiffIdx] = useState(1)
  const [notes, setNotes] = useState<Note[]>([])
  const [score, setScore] = useState(0)
  const [combo, setCombo] = useState(0)
  const [mult, setMult] = useState(1)
  const [energy, setEnergy] = useState(100)
  const [running, setRunning] = useState(false)
  const [over, setOver] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [records, setRecords] = useState<number[]>([0,0,0])

  const notesRef = useRef<Note[]>([])
  const scoreRef = useRef(0); const comboRef = useRef(0); const energyRef = useRef(100)
  const runRef = useRef(false); const tickRef = useRef<any>(null); const spawnRef = useRef<any>(null); const idRef = useRef(0)

  useEffect(() => { AsyncStorage.getItem(HS_KEY).then(v => { if(v) setRecords(JSON.parse(v)) }).catch(()=>{}) }, [])
  useEffect(() => () => { clearInterval(tickRef.current); clearInterval(spawnRef.current) }, [])

  const stop = () => { clearInterval(tickRef.current); clearInterval(spawnRef.current); tickRef.current=null; spawnRef.current=null }

  const endGame = useCallback(async () => {
    stop(); runRef.current=false; setRunning(false); setOver(true)
    const s = scoreRef.current
    setRecords(prev => {
      const next = [...prev]; if (s > next[diffIdx]) next[diffIdx] = s
      AsyncStorage.setItem(HS_KEY, JSON.stringify(next)).catch(()=>{})
      return next
    })
  }, [diffIdx])

  const spawn = useCallback(() => {
    const n: Note = { id: ++idRef.current, lane: Math.floor(Math.random()*4), y: -0.08, hit: false }
    notesRef.current = [...notesRef.current, n]; setNotes([...notesRef.current])
  }, [])

  const start = useCallback(() => {
    stop(); const d = DIFFS[diffIdx]
    notesRef.current=[]; scoreRef.current=0; comboRef.current=0; energyRef.current=100; idRef.current=0
    setNotes([]); setScore(0); setCombo(0); setMult(1); setEnergy(100); setOver(false); setFeedback(null)
    setRunning(true); runRef.current=true; spawn()
    spawnRef.current = setInterval(() => { if(runRef.current) spawn() }, d.spawn)
    tickRef.current = setInterval(() => {
      if(!runRef.current) return
      let miss = 0
      const next = notesRef.current.map(n=>({...n, y: n.y + d.speed})).filter(n => {
        if(!n.hit && n.y > 1.05){ miss++; return false }
        return n.y < 1.15
      })
      if(miss){
        comboRef.current = 0; setCombo(0); setMult(1)
        energyRef.current = Math.max(0, energyRef.current - miss*12)
        setEnergy(energyRef.current); setFeedback('FALLO')
        if(energyRef.current <= 0){ notesRef.current=next; setNotes([...next]); endGame(); return }
      }
      notesRef.current = next; setNotes([...next])
    }, 40)
  }, [diffIdx, endGame, spawn])

  const tap = (lane: number) => {
    if(!runRef.current) return
    const idx = notesRef.current.findIndex(n => !n.hit && n.lane===lane && n.y > 0.72 && n.y < 1.02)
    if(idx >= 0){
      const n = notesRef.current[idx]; n.hit = true
      const perfect = n.y > 0.84 && n.y < 0.96
      comboRef.current += 1; const c = comboRef.current
      const m = c >= 16 ? 8 : c >= 8 ? 4 : c >= 4 ? 2 : 1
      setCombo(c); setMult(m)
      const pts = (perfect ? 150 : 100) * m
      scoreRef.current += pts; setScore(scoreRef.current)
      energyRef.current = Math.min(100, energyRef.current + (perfect ? 6 : 3)); setEnergy(energyRef.current)
      setFeedback(perfect ? 'PERFECTO' : 'BIEN')
      Haptics.impactAsync(perfect ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light).catch(()=>{})
      const id = n.id
      setTimeout(()=>{ notesRef.current = notesRef.current.filter(x=>x.id!==id); setNotes([...notesRef.current]) }, 50)
    } else {
      comboRef.current = 0; setCombo(0); setMult(1)
      energyRef.current = Math.max(0, energyRef.current - 5); setEnergy(energyRef.current)
      setFeedback('FALLO')
      if(energyRef.current <= 0) endGame()
    }
  }

  return (
    <View style={s.c}>
      <Text style={s.k}>MOD // JUEGO</Text>
      <Text style={s.t}>PULSO SINCRO</Text>
      <View style={s.diffs}>
        {DIFFS.map((d,i)=>(<Pressable key={d.label} onPress={()=>!running && setDiffIdx(i)} style={[s.diff, diffIdx===i && s.diffA]}><Text style={[s.diffT, diffIdx===i&&{color:'#09090B'}]}>{d.label}</Text></Pressable>))}
      </View>
      <View style={s.hud}>
        <View style={s.box}><Text style={s.hl}>PUNTOS</Text><Text style={s.hv}>{score}</Text></View>
        <View style={s.box}><Text style={s.hl}>COMBO</Text><Text style={[s.hv,{color:theme.acid}]}>x{mult}</Text></View>
        <View style={s.box}><Text style={s.hl}>RÉCORD</Text><Text style={s.hv}>{records[diffIdx]}</Text></View>
      </View>
      <View style={s.energyBg}><View style={[s.energyFill,{width:`${energy}%`, backgroundColor: energy>30?theme.acid:theme.amber}]} /></View>
      <Text style={s.fb}>{feedback || ' '}</Text>

      <View style={s.arena}>
        {[0,1,2,3].map(lane => (
          <View key={lane} style={s.lane}>
            {notes.filter(n=>n.lane===lane && !n.hit).map(n => (
              <View key={n.id} style={[s.note, { top: `${n.y*100}%` }]} />
            ))}
            <View style={s.hit} />
            <Pressable onPress={()=>tap(lane)} style={s.tap}><Text style={s.tapT}>TOCA</Text></Pressable>
          </View>
        ))}
        {over && <View style={s.ov}><View style={s.ovBox}><Text style={s.ovT}>FIN DEL JUEGO</Text><Text style={s.ovS}>{score}</Text><Text style={s.ovR}>RÉCORD {records[diffIdx]}</Text></View></View>}
      </View>

      <Pressable onPress={start} style={s.btn}><Text style={s.btnT}>{running?'REINICIAR':over?'JUGAR DE NUEVO':'INICIAR'}</Text></Pressable>
    </View>
  )
}

const s = StyleSheet.create({
  c:{flex:1,backgroundColor:theme.bg,padding:14,paddingTop:18},
  k:{color:theme.muted,fontSize:10,fontFamily:'monospace',letterSpacing:2},
  t:{color:theme.text,fontSize:30,fontWeight:'800',marginBottom:8},
  diffs:{flexDirection:'row',gap:8,marginBottom:8},
  diff:{flex:1,paddingVertical:7,borderWidth:1,borderColor:theme.border,alignItems:'center',backgroundColor:theme.panel},
  diffA:{backgroundColor:theme.acid,borderColor:theme.acid},
  diffT:{color:theme.muted,fontSize:11,fontWeight:'700',fontFamily:'monospace'},
  hud:{flexDirection:'row',gap:8,marginBottom:6},
  box:{flex:1,backgroundColor:theme.panel,borderWidth:1,borderColor:theme.border,padding:8,alignItems:'center'},
  hl:{color:theme.muted,fontSize:9,fontFamily:'monospace',letterSpacing:1},
  hv:{color:theme.text,fontSize:18,fontWeight:'800'},
  energyBg:{height:8,backgroundColor:'#1f1f23',borderWidth:1,borderColor:theme.border,marginBottom:4},
  energyFill:{height:'100%'},
  fb:{textAlign:'center',color:theme.acid,fontFamily:'monospace',fontWeight:'700',height:20,marginBottom:4},
  arena:{flex:1,flexDirection:'row',gap:6,minHeight:280,marginBottom:10},
  lane:{flex:1,backgroundColor:theme.panel,borderWidth:1,borderColor:theme.border,overflow:'hidden'},
  note:{position:'absolute',left:'12%',width:'76%',height:22,backgroundColor:theme.acid},
  hit:{position:'absolute',left:0,right:0,bottom:56,height:2,backgroundColor:theme.amber},
  tap:{position:'absolute',left:0,right:0,bottom:0,height:56,borderTopWidth:1,borderTopColor:theme.border,alignItems:'center',justifyContent:'center',backgroundColor:'#0d0d10'},
  tapT:{color:theme.muted,fontSize:10,fontWeight:'700',fontFamily:'monospace'},
  ov:{position:'absolute',top:0,left:0,right:0,bottom:0,backgroundColor:'rgba(9,9,11,0.88)',alignItems:'center',justifyContent:'center'},
  ovBox:{borderWidth:1,borderColor:theme.acid,padding:24,backgroundColor:theme.panel,alignItems:'center'},
  ovT:{color:theme.muted,fontSize:11,fontFamily:'monospace',letterSpacing:2},
  ovS:{color:theme.acid,fontSize:48,fontWeight:'900'},
  ovR:{color:theme.text,fontSize:14,fontFamily:'monospace'},
  btn:{backgroundColor:theme.acid,paddingVertical:13,alignItems:'center'},
  btnT:{color:'#09090B',fontWeight:'900',fontSize:13,letterSpacing:1},
})
