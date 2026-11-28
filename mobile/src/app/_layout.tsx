import { useEffect, type ReactNode } from 'react'
import { Stack, usePathname, useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { AuthProvider } from '@/context/AuthProvider'
import { LibraryProvider } from '@/context/LibraryProvider'
import { useAuth } from '@/context/useAuth'
import { colors } from '@/theme'

const PUBLIC_ROUTES = ['/login', '/signup', '/maintenance']

function MaintenanceGate({ children }: { children: ReactNode }) {
  const { loading, maintenance, profile } = useAuth()
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    if (loading) return
    if (maintenance && !profile?.isAdmin && !PUBLIC_ROUTES.includes(pathname)) {
      router.replace('/maintenance')
    }
  }, [loading, maintenance, profile?.isAdmin, pathname, router])

  return <>{children}</>
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthProvider>
        <LibraryProvider>
          <StatusBar style="light" />
          <MaintenanceGate>
            <Stack
              screenOptions={{
                contentStyle: { backgroundColor: colors.bg },
                headerStyle: { backgroundColor: colors.surface },
                headerTintColor: colors.text,
                headerTitleStyle: { fontWeight: '700' },
              }}
            >
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen name="details" options={{ title: 'Details' }} />
              <Stack.Screen name="anime" options={{ title: 'Anime' }} />
              <Stack.Screen name="watchlist" options={{ title: 'My list' }} />
              <Stack.Screen name="history" options={{ title: 'History' }} />
              <Stack.Screen name="lists" options={{ title: 'Lists' }} />
              <Stack.Screen name="admin" options={{ title: 'Admin' }} />
              <Stack.Screen name="player" options={{ title: 'Player' }} />
              <Stack.Screen name="login" options={{ title: 'Sign in' }} />
              <Stack.Screen name="signup" options={{ title: 'Create account' }} />
              <Stack.Screen name="maintenance" options={{ title: 'Maintenance' }} />
            </Stack>
          </MaintenanceGate>
        </LibraryProvider>
      </AuthProvider>
    </GestureHandlerRootView>
  )
}
