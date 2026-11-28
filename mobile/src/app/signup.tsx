import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { router } from 'expo-router'
import { Brand, Button, Input, PageTitle, Screen } from '@/components/ui'
import { useAuth } from '@/context/useAuth'
import { colors, spacing } from '@/theme'

export default function SignupScreen() {
  const { signUp } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async () => {
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      const result = await signUp(email.trim(), password, name.trim() || 'CineBlaze member')
      if (result === 'signed-in') router.replace('/')
      else setNotice('Check your inbox to confirm your email, then sign in.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create your account')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Screen>
      <Brand />
      <PageTitle title="Join CineBlaze" subtitle="Keep your list, ratings and watch history in sync." />
      <Input label="Display name" value={name} onChangeText={setName} placeholder="What should we call you?" />
      <Input label="Email" value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" />
      <Input label="Password" value={password} onChangeText={setPassword} placeholder="At least 6 characters" secureTextEntry />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {notice ? <Text style={styles.notice}>{notice}</Text> : null}
      <View style={styles.spacer} />
      <Button label={busy ? 'Creating…' : 'Create account'} onPress={submit} disabled={busy || !email || !password} />
      <View style={styles.spacer} />
      <Button label="Back to sign in" onPress={() => router.push('/login')} variant="secondary" />
    </Screen>
  )
}

const styles = StyleSheet.create({
  error: { color: colors.danger, fontSize: 13, marginBottom: spacing.sm },
  notice: { color: colors.accent, fontSize: 13, marginBottom: spacing.sm },
  spacer: { height: spacing.sm },
})
