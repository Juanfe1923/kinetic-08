import { NavigationContainer, DarkTheme } from '@react-navigation/native'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { StatusBar } from 'expo-status-bar'
import { Text } from 'react-native'
import { HomeScreen } from './src/screens/HomeScreen'
import { PadsScreen } from './src/screens/PadsScreen'
import { PulseSyncScreen } from './src/screens/PulseSyncScreen'
import { AboutScreen } from './src/screens/AboutScreen'
import { theme } from './src/theme'

const Tab = createBottomTabNavigator()
const navTheme = { ...DarkTheme, colors: { ...DarkTheme.colors, background: theme.bg, card: theme.panel, border: theme.border, primary: theme.acid, text: theme.text } }

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer theme={navTheme}>
        <StatusBar style="light" />
        <Tab.Navigator screenOptions={({ route }) => ({
          headerStyle: { backgroundColor: theme.panel, borderBottomColor: theme.border, borderBottomWidth: 1 },
          headerTintColor: theme.text, headerTitleStyle: { fontWeight: '800', fontFamily: 'monospace', fontSize: 13 },
          tabBarStyle: { backgroundColor: theme.panel, borderTopColor: theme.border, borderTopWidth: 1 },
          tabBarActiveTintColor: theme.acid, tabBarInactiveTintColor: theme.muted,
          tabBarIcon: ({ color }) => {
            const m: Record<string,string> = { Inicio:'◼', 'Panel Táctil':'▦', 'Pulso Sincro':'▤', Acerca:'i' }
            return <Text style={{ color, fontSize: 16, fontWeight: '900' }}>{m[route.name]||'•'}</Text>
          },
        })}>
          <Tab.Screen name="Inicio" component={HomeScreen} />
          <Tab.Screen name="Panel Táctil" component={PadsScreen} />
          <Tab.Screen name="Pulso Sincro" component={PulseSyncScreen} />
          <Tab.Screen name="Acerca" component={AboutScreen} />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  )
}
