import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Image } from 'expo-image'
import { router } from 'expo-router'
import { Star } from 'lucide-react-native'
import type { ReactElement, ReactNode } from 'react'
import { colors, radius, spacing } from '@/theme'
import type { TitleSummary } from '@/lib/tmdb'

export type PosterItem = Pick<TitleSummary, 'id' | 'kind' | 'title' | 'year' | 'rating' | 'poster'>

export function Screen({
  children,
  padded = true,
  refreshControl,
}: {
  children: ReactNode
  padded?: boolean
  refreshControl?: ReactElement
}) {
  return (
    <SafeAreaView edges={['top']} style={styles.flex}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={[styles.content, padded && styles.padded]}
        keyboardShouldPersistTaps="handled"
        refreshControl={refreshControl}
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  )
}

export function Brand() {
  return (
    <View style={styles.brandRow}>
      <Text style={styles.brandMark}>◈</Text>
      <Text style={styles.brand}>CINEBLAZE</Text>
    </View>
  )
}

export function PageTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.pageTitle}>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  )
}

export function Section({
  title,
  action,
  children,
}: {
  title: string
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {action}
      </View>
      {children}
    </View>
  )
}

export function PosterCard({ item, width = 122 }: { item: PosterItem; width?: number }) {
  return (
    <Pressable
      style={[styles.card, { width }]}
      onPress={() =>
        router.push({
          pathname: '/details',
          params: { id: String(item.id), kind: item.kind },
        })
      }
    >
      <Image
        source={{ uri: item.poster }}
        style={[styles.poster, { width, height: width * 1.5 }]}
        contentFit="cover"
        cachePolicy="memory-disk"
      />
      <View style={styles.ratingBadge}>
        <Star size={10} color={colors.bg} fill={colors.bg} />
        <Text style={styles.ratingText}>{item.rating}</Text>
      </View>
      <Text style={styles.cardTitle} numberOfLines={2}>
        {item.title}
      </Text>
      <Text style={styles.cardMeta}>
        {item.year} · {item.kind === 'tv' ? 'Series' : 'Film'}
      </Text>
    </Pressable>
  )
}

export function PosterRow({ items, title }: { items: TitleSummary[]; title?: string }) {
  if (items.length === 0) return null
  return (
    <Section title={title ?? 'Trending'}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {items.map((item) => (
          <PosterCard key={`${item.kind}-${item.id}`} item={item} />
        ))}
      </ScrollView>
    </Section>
  )
}

export function Chip({
  label,
  active,
  onPress,
}: {
  label: string
  active?: boolean
  onPress: () => void
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, active && styles.chipActive]}
      accessibilityRole="button"
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  )
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled,
}: {
  label: string
  onPress: () => void
  variant?: 'primary' | 'secondary' | 'danger'
  disabled?: boolean
}) {
  const background =
    variant === 'primary' ? colors.accent : variant === 'danger' ? colors.danger : colors.surfaceAlt
  const textColor = variant === 'primary' || variant === 'danger' ? colors.bg : colors.text
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[styles.button, { backgroundColor: background }, disabled && styles.disabled]}
    >
      <Text style={[styles.buttonText, { color: textColor }]}>{label}</Text>
    </Pressable>
  )
}

export function Input({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  keyboardType,
}: {
  label: string
  value: string
  onChangeText: (value: string) => void
  placeholder?: string
  secureTextEntry?: boolean
  keyboardType?: 'default' | 'email-address'
}) {
  return (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize="none"
        style={styles.input}
      />
    </View>
  )
}

export function StateBlock({
  loading,
  error,
  empty,
  onRetry,
}: {
  loading?: boolean
  error?: string | null
  empty?: boolean
  onRetry?: () => void
}) {
  if (loading) {
    return (
      <View style={styles.state}>
        <ActivityIndicator color={colors.accent} />
        <Text style={styles.stateText}>Loading…</Text>
      </View>
    )
  }
  if (error) {
    return (
      <View style={styles.state}>
        <Text style={styles.stateText}>{error}</Text>
        {onRetry ? <Button label="Retry" onPress={onRetry} variant="secondary" /> : null}
      </View>
    )
  }
  if (empty) {
    return (
      <View style={styles.state}>
        <Text style={styles.stateText}>Nothing here yet.</Text>
      </View>
    )
  }
  return null
}

export function ProgressBar({ value }: { value: number }) {
  return (
    <View style={styles.progressTrack}>
      <View style={[styles.progressFill, { width: `${Math.min(100, Math.max(0, value))}%` }]} />
    </View>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  content: { flexGrow: 1 },
  padded: { paddingHorizontal: spacing.md, paddingBottom: spacing.xl },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  brandMark: { color: colors.accent, fontSize: 20 },
  brand: { color: colors.text, fontSize: 15, fontWeight: '800', letterSpacing: 3 },
  pageTitle: { marginBottom: spacing.lg, marginTop: spacing.md },
  title: { color: colors.text, fontSize: 30, fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { color: colors.muted, fontSize: 13, marginTop: spacing.xs },
  section: { marginTop: spacing.lg },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  sectionTitle: { color: colors.text, fontSize: 17, fontWeight: '700' },
  row: { gap: spacing.sm, paddingRight: spacing.md },
  card: { marginRight: spacing.sm },
  poster: { borderRadius: radius.md, backgroundColor: colors.surfaceAlt },
  ratingBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.accent,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: radius.sm,
  },
  ratingText: { color: colors.bg, fontSize: 10, fontWeight: '800' },
  cardTitle: { color: colors.text, fontSize: 12, fontWeight: '600', marginTop: 7 },
  cardMeta: { color: colors.muted, fontSize: 10, marginTop: 2 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.surfaceAlt,
    marginRight: 8,
  },
  chipActive: { backgroundColor: colors.accent },
  chipText: { color: colors.muted, fontSize: 12, fontWeight: '600' },
  chipTextActive: { color: colors.bg },
  button: {
    paddingVertical: 14,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
  },
  buttonText: { fontSize: 14, fontWeight: '800' },
  disabled: { opacity: 0.5 },
  inputGroup: { marginBottom: spacing.md },
  inputLabel: { color: colors.muted, fontSize: 12, marginBottom: 6 },
  input: {
    backgroundColor: colors.surfaceAlt,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: colors.text,
    fontSize: 14,
  },
  state: { alignItems: 'center', justifyContent: 'center', paddingVertical: 48, gap: 10 },
  stateText: { color: colors.muted, fontSize: 13, textAlign: 'center' },
  progressTrack: {
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.surfaceAlt,
    overflow: 'hidden',
    marginTop: 5,
  },
  progressFill: { height: '100%', backgroundColor: colors.accent },
})
