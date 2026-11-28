import { router } from 'expo-router'
import { StyleSheet, Text, View } from 'react-native'
import { Brand, Button, Screen } from '@/components/ui'
import { useAuth } from '@/context/useAuth'
import { colors, spacing } from '@/theme'

export default function MaintenanceScreen() {
  const { loading, profile } = useAuth()

  return (
    <Screen>
      <Brand />
      <View style={styles.card}>
        <Text style={styles.eyebrow}>◈ CINEBLAZE</Text>
        <Text style={styles.title}>{"We're tuning the projector."}</Text>
        <Text style={styles.copy}>
          CineBlaze is in maintenance mode. Sign in with an admin account or check back in a few minutes.
        </Text>
      </View>
      {!loading && profile?.isAdmin ? (
        <Button label="Open admin panel" onPress={() => router.replace('/admin')} />
      ) : (
        <Button label="Go to sign in" onPress={() => router.replace('/login')} variant="secondary" />
      )}
    </Screen>
  )
}

const styles = StyleSheet.create({
  card: { marginTop: spacing.xl, marginBottom: spacing.lg },
  eyebrow: { color: colors.accent, fontSize: 11, fontWeight: '800', letterSpacing: 2 },
  title: { color: colors.text, fontSize: 28, fontWeight: '800', marginTop: spacing.sm },
  copy: { color: colors.muted, fontSize: 14, lineHeight: 21, marginTop: spacing.md },
})
