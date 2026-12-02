import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { StatusBar } from 'expo-status-bar'
import { theme } from '../theme'

export function HomeScreen() {
  return (
    <ScrollView style={s.c} contentContainerStyle={s.p}>
      <StatusBar style="light" />
      <View style={s.logoRow}>
        <View style={s.logoMark}><Text style={s.logoWave}>~</Text></View>
        <View>
          <Text style={s.logoText}>KINETIC<Text style={{color:theme.acid}}>-08</Text></Text>
          <Text style={s.k}>COMPAÑERO MÓVIL</Text>
        </View>
      </View>
      <Text style={s.t}>CONTROL{'\n'}<Text style={{color:theme.acid}}>MODULAR</Text></Text>
      <Text style={s.lead}>Controlador de bolsillo y juego rítmico Pulso Sincro. Estética sigilo oscuro, 100% local.</Text>
      <View style={s.row}>
        {[['9','PADS'],['XY','FILTRO'],['3','MODOS PPM']].map(([v,l])=>(
          <View key={l} style={s.stat}><Text style={s.sv}>{v}</Text><Text style={s.sl}>{l}</Text></View>
        ))}
      </View>
      <View style={s.card}>
        <Text style={s.ct}>MÓDULOS</Text>
        <Text style={s.it}>• Panel táctil: 9 pads MPC con vibración + pad XY para frecuencia/resonancia.</Text>
        <Text style={s.it}>• Pulso Sincro: 4 carriles, 90/120/145 PPM, combos, energía, PERFECTO/BIEN, récords locales.</Text>
      </View>
    </ScrollView>
  )
}
const s = StyleSheet.create({
  c:{flex:1,backgroundColor:theme.bg}, p:{padding:20,paddingTop:24,paddingBottom:40},
  logoRow:{flexDirection:'row',alignItems:'center',gap:12,marginBottom:8},
  logoMark:{width:44,height:44,borderWidth:2,borderColor:theme.acid,backgroundColor:theme.panel,alignItems:'center',justifyContent:'center',transform:[{rotate:'45deg'}]},
  logoWave:{color:theme.acid,fontSize:22,fontWeight:'900',transform:[{rotate:'-45deg'}]},
  logoText:{color:theme.text,fontSize:22,fontWeight:'900',letterSpacing:-0.5},
  k:{color:theme.muted,fontSize:10,fontFamily:'monospace',letterSpacing:2},
  t:{color:theme.text,fontSize:42,fontWeight:'900',lineHeight:44,marginTop:8},
  lead:{color:theme.muted,fontSize:14,lineHeight:21,marginTop:14,marginBottom:18},
  row:{flexDirection:'row',gap:8,marginBottom:16},
  stat:{flex:1,backgroundColor:theme.panel,borderWidth:1,borderColor:theme.border,padding:14,alignItems:'center'},
  sv:{color:theme.acid,fontSize:24,fontWeight:'900'}, sl:{color:theme.muted,fontSize:10,fontFamily:'monospace',marginTop:2},
  card:{backgroundColor:theme.panel,borderWidth:1,borderColor:theme.border,padding:16},
  ct:{color:theme.acid,fontSize:11,fontFamily:'monospace',letterSpacing:2,marginBottom:10},
  it:{color:theme.text,fontSize:13,lineHeight:20,marginBottom:6},
})
