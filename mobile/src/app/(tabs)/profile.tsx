import { useState, type ReactNode } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { router } from 'expo-router'
import { Bookmark, Clock3, List, LogOut, Settings2, Shield } from 'lucide-react-native'
import { Brand, Button, Input, PageTitle, Screen, Section } from '@/components/ui'
import { useAuth } from '@/context/useAuth'
import { useLibrary } from '@/context/useLibrary'
import { colors, radius, spacing } from '@/theme'

export default function ProfileScreen() {
  const { user, profile, signOut, updateProfile } = useAuth()
  const { watchlist, history } = useLibrary()
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(profile?.name ?? '')

  if (!user) {
    return (
      <Screen>
        <Brand />
        <PageTitle title="Your CineBlaze" subtitle="Sign in to sync your list, ratings and history." />
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Welcome, guest.</Text>
          <Text style={styles.cardText}>
            You can browse everything right now. Sign in when you want your watchlist on every device.
          </Text>
        </View>
        <Button label="Sign in" onPress={() => router.push('/login')} />
        <View style={styles.spacer} />
        <Button label="Create an account" onPress={() => router.push('/signup')} variant="secondary" />
        <View style={styles.spacer} />
        <Button label="My local list" onPress={() => router.push('/watchlist')} variant="secondary" />
      </Screen>
    )
  }

  return (
    <Screen>
      <Brand />
      <PageTitle title={profile?.name ?? 'Your profile'} subtitle={profile?.email ?? user.email ?? ''} />

      <Section title="Library">
        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{watchlist.length}</Text>
            <Text style={styles.statLabel}>In my list</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{history.length}</Text>
            <Text style={styles.statLabel}>Watched</Text>
          </View>
        </View>
        <View style={styles.links}>
          <NavLink icon={<Bookmark size={18} color={colors.accent} />} label="Watchlist" onPress={() => router.push('/watchlist')} />
          <NavLink icon={<Clock3 size={18} color={colors.accent} />} label="History" onPress={() => router.push('/history')} />
          <NavLink icon={<List size={18} color={colors.accent} />} label="Custom lists" onPress={() => router.push('/lists')} />
        </View>
      </Section>

      <Section title="Account">
        {editing ? (
          <View style={styles.card}>
            <Input label="Display name" value={name} onChangeText={setName} />
            <Button
              label="Save"
              onPress={async () => {
                await updateProfile(name.trim() || 'CineBlaze member')
                setEditing(false)
              }}
            />
          </View>
        ) : (
          <>
            <NavLink icon={<Settings2 size={18} color={colors.accent} />} label="Edit display name" onPress={() => { setName(profile?.name ?? ''); setEditing(true) }} />
            {profile?.isAdmin ? (
              <NavLink icon={<Shield size={18} color={colors.accent} />} label="Admin panel" onPress={() => router.push('/admin')} />
            ) : null}
            <NavLink icon={<LogOut size={18} color={colors.danger} />} label="Sign out" onPress={() => signOut().catch(() => {})} />
          </>
        )}
      </Section>
    </Screen>
  )
}

function NavLink({
  icon,
  label,
  onPress,
}: {
  icon: ReactNode
  label: string
  onPress: () => void
}) {
  return (
    <Pressable style={styles.navLink} onPress={onPress}>
      <View style={styles.navIcon}>{icon}</View>
      <Text style={styles.navLabel}>{label}</Text>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surfaceAlt, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm, gap: spacing.sm },
  cardTitle: { color: colors.text, fontSize: 16, fontWeight: '700' },
  cardText: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  spacer: { height: spacing.sm },
  stats: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
  stat: { flex: 1, backgroundColor: colors.surfaceAlt, borderRadius: radius.md, padding: spacing.md },
  statValue: { color: colors.accent, fontSize: 24, fontWeight: '800' },
  statLabel: { color: colors.muted, fontSize: 11, marginTop: 4 },
  links: { gap: 6 },
  navLink: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.surfaceAlt, borderRadius: radius.md, padding: spacing.md },
  navIcon: { width: 20 },
  navLabel: { flex: 1, color: colors.text, fontSize: 13, fontWeight: '600' },
  chevron: { color: colors.muted, fontSize: 20 },
})
