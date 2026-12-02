import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { theme } from '../theme'

export function AboutScreen() {
  return (
    <ScrollView style={s.c} contentContainerStyle={s.p}>
      <Text style={s.k}>ACERCA DE</Text>
      <Text style={s.t}>KINETIC-08</Text>
      <View style={s.card}>
        <Text style={s.ct}>COMPAÑERO MÓVIL</Text>
        <Text style={s.it}>• 9 pads MPC con vibración háptica y respuesta visual.</Text>
        <Text style={s.it}>• Pad XY táctil: desliza para controlar frecuencia y resonancia en tiempo real.</Text>
        <Text style={s.it}>• Pulso Sincro: 3 niveles (90/120/145 PPM), 4 carriles, combos x2/x4/x8, energía, PERFECTO/BIEN, récords locales.</Text>
      </View>
      <View style={s.card}>
        <Text style={s.ct}>COMPILAR APK</Text>
        <Text style={s.it}>Expo + EAS Build. `eas.json` configurado con buildType apk. Copia el APK a `web/public/downloads/kinetic-08.apk`.</Text>
      </View>
    </ScrollView>
  )
}
const s = StyleSheet.create({
  c:{flex:1,backgroundColor:theme.bg}, p:{padding:20,paddingTop:24,paddingBottom:40},
  k:{color:theme.muted,fontSize:10,fontFamily:'monospace',letterSpacing:2},
  t:{color:theme.text,fontSize:34,fontWeight:'900',marginTop:6,marginBottom:14},
  card:{backgroundColor:theme.panel,borderWidth:1,borderColor:theme.border,padding:16,marginBottom:12},
  ct:{color:theme.acid,fontSize:11,fontFamily:'monospace',letterSpacing:2,marginBottom:10},
  it:{color:theme.text,fontSize:13,lineHeight:20,marginBottom:6},
})
