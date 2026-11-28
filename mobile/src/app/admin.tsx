import { useCallback, useEffect, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Shield } from 'lucide-react-native'
import { Button, PageTitle, Screen, StateBlock } from '@/components/ui'
import { useAuth } from '@/context/useAuth'
import { fetchAdminCounts, fetchProfiles, setProfileAdmin } from '@/lib/data'
import type { UserProfile } from '@/lib/types'
import { colors, radius, spacing } from '@/theme'

export default function AdminScreen() {
  const { user, profile, maintenance, setMaintenance } = useAuth()
  const [profiles, setProfiles] = useState<UserProfile[]>([])
  const [counts, setCounts] = useState<Record<string, { lists: number; history: number }>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    await Promise.resolve()
    if (!profile?.isAdmin) return
    setLoading(true)
    setError(null)
    try {
      const [rows, totals] = await Promise.all([fetchProfiles(), fetchAdminCounts()])
      setProfiles(rows)
      setCounts(totals)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load admin data')
    } finally {
      setLoading(false)
    }
  }, [profile?.isAdmin])

  useEffect(() => {
    void Promise.resolve().then(() => {
      void load()
    })
  }, [load])

  if (!profile?.isAdmin) {
    return (
      <Screen>
        <PageTitle title="Admin" subtitle="Admin access required." />
        <StateBlock error="You do not have permission to view this screen." />
      </Screen>
    )
  }

  return (
    <Screen>
      <PageTitle title="Admin panel" subtitle="Site controls and user library overview." />

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardIcon}>
            <Shield size={18} color={colors.accent} />
          </View>
          <View style={styles.cardHeading}>
            <Text style={styles.cardTitle}>Maintenance mode</Text>
            <Text style={styles.cardCopy}>
              {maintenance ? 'CineBlaze is closed to non-admin users.' : 'CineBlaze is open to everyone.'}
            </Text>
          </View>
        </View>
        <Button
          label={maintenance ? 'Turn maintenance off' : 'Turn maintenance on'}
          variant={maintenance ? 'danger' : 'primary'}
          onPress={() => setMaintenance(!maintenance).catch(() => setError('Could not update maintenance'))}
        />
      </View>

      {error ? <StateBlock error={error} onRetry={load} /> : null}
      {loading ? <StateBlock loading /> : null}

      <Text style={styles.sectionTitle}>Users · {profiles.length}</Text>
      {profiles.map((row) => {
        const isSelf = row.id === user?.id
        const stats = counts[row.id] ?? { lists: 0, history: 0 }
        return (
          <View key={row.id} style={styles.userCard}>
            <View style={styles.userHeader}>
              <View style={styles.userInfo}>
                <Text style={styles.userName} numberOfLines={1}>{row.name}</Text>
                <Text style={styles.userEmail} numberOfLines={1}>{row.email}</Text>
                <Text style={styles.userStats}>
                  {stats.lists} lists · {stats.history} history entries
                </Text>
              </View>
              <View style={[styles.role, row.isAdmin && styles.roleAdmin]}>
                <Text style={[styles.roleText, row.isAdmin && styles.roleTextAdmin]}>
                  {row.isAdmin ? 'ADMIN' : 'USER'}
                </Text>
              </View>
            </View>
            <Pressable
              style={[styles.roleButton, isSelf && styles.disabled]}
              disabled={isSelf}
              onPress={() => setProfileAdmin(row.id, !row.isAdmin).then(load).catch(() => setError('Could not update role'))}
            >
              <Text style={styles.roleButtonText}>
                {isSelf ? 'Your account' : row.isAdmin ? 'Remove admin' : 'Make admin'}
              </Text>
            </Pressable>
          </View>
        )
      })}
    </Screen>
  )
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surfaceAlt, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.lg },
  cardHeader: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  cardIcon: { width: 32, alignItems: 'center' },
  cardHeading: { flex: 1 },
  cardTitle: { color: colors.text, fontSize: 15, fontWeight: '800' },
  cardCopy: { color: colors.muted, fontSize: 12, marginTop: 3 },
  sectionTitle: { color: colors.text, fontSize: 17, fontWeight: '700', marginBottom: spacing.sm },
  userCard: { backgroundColor: colors.surfaceAlt, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm },
  userHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, marginBottom: spacing.sm },
  userInfo: { flex: 1 },
  userName: { color: colors.text, fontSize: 14, fontWeight: '700' },
  userEmail: { color: colors.muted, fontSize: 11, marginTop: 2 },
  userStats: { color: colors.muted, fontSize: 10, marginTop: 5 },
  role: { backgroundColor: colors.surface, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 5 },
  roleAdmin: { backgroundColor: colors.accent },
  roleText: { color: colors.muted, fontSize: 9, fontWeight: '800' },
  roleTextAdmin: { color: colors.bg },
  roleButton: { backgroundColor: colors.surface, borderRadius: radius.sm, paddingVertical: 9, alignItems: 'center' },
  roleButtonText: { color: colors.text, fontSize: 12, fontWeight: '700' },
  disabled: { opacity: 0.5 },
})
