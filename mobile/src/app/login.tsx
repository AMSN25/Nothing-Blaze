import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { router } from 'expo-router'
import { Brand, Button, Input, PageTitle, Screen } from '@/components/ui'
import { useAuth } from '@/context/useAuth'
import { colors, spacing } from '@/theme'

export default function LoginScreen() {
  const { signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async () => {
    setBusy(true)
    setError(null)
    try {
      await signIn(email.trim(), password)
      router.replace('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign in')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Screen>
      <Brand />
      <PageTitle title="Welcome back" subtitle="Sign in to sync your CineBlaze library." />
      <Input label="Email" value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" />
      <Input label="Password" value={password} onChangeText={setPassword} placeholder="Your password" secureTextEntry />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <View style={styles.spacer} />
      <Button label={busy ? 'Signing in…' : 'Sign in'} onPress={submit} disabled={busy || !email || !password} />
      <View style={styles.spacer} />
      <Button label="Create an account" onPress={() => router.push('/signup')} variant="secondary" />
    </Screen>
  )
}

const styles = StyleSheet.create({
  error: { color: colors.danger, fontSize: 13, marginBottom: spacing.sm },
  spacer: { height: spacing.sm },
})
