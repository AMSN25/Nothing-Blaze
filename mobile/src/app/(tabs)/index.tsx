import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { router } from 'expo-router'
import { Image } from 'expo-image'
import { Bookmark, Clapperboard, Clock3, Sparkles } from 'lucide-react-native'
import {
  Brand,
  Button,
  PosterRow,
  ProgressBar,
  Screen,
  Section,
  StateBlock,
} from '@/components/ui'
import { useAuth } from '@/context/useAuth'
import { useLibrary } from '@/context/useLibrary'
import { fetchDiscover, fetchTrending, type TitleSummary } from '@/lib/tmdb'
import { colors, radius, spacing } from '@/theme'

export default function HomeScreen() {
  const { profile } = useAuth()
  const { history } = useLibrary()
  const [trending, setTrending] = useState<TitleSummary[]>([])
  const [films, setFilms] = useState<TitleSummary[]>([])
  const [series, setSeries] = useState<TitleSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    await Promise.resolve()
    setLoading(true)
    setError(null)
    try {
      const [trend, moviePage, tvPage] = await Promise.all([
        fetchTrending(),
        fetchDiscover('movie'),
        fetchDiscover('tv'),
      ])
      setTrending(trend)
      setFilms(moviePage.items.slice(0, 12))
      setSeries(tvPage.items.slice(0, 12))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load the catalogue')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void Promise.resolve().then(() => {
      void load()
    })
  }, [load])

  const hero = trending[0]
  const continueWatching = history.filter((entry) => entry.progress < 95).slice(0, 10)

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <Brand />
      </View>

      {error ? <StateBlock error={error} onRetry={load} /> : null}

      {hero ? (
        <Pressable
          style={styles.hero}
          onPress={() =>
            router.push({ pathname: '/details', params: { id: String(hero.id), kind: hero.kind } })
          }
        >
          <Image source={{ uri: hero.backdrop }} style={styles.heroImage} contentFit="cover" />
          <View style={styles.heroShade} />
          <View style={styles.heroContent}>
            <Text style={styles.eyebrow}>◈ TRENDING NOW</Text>
            <Text style={styles.heroTitle}>{hero.title}</Text>
            <Text style={styles.heroMeta}>
              ★ {hero.rating} · {hero.year} · {hero.kind === 'tv' ? 'Series' : 'Film'}
            </Text>
            <Text style={styles.heroOverview} numberOfLines={3}>
              {hero.overview}
            </Text>
            <Button label="View details" onPress={() => router.push({ pathname: '/details', params: { id: String(hero.id), kind: hero.kind } })} />
          </View>
        </Pressable>
      ) : null}

      {loading ? <StateBlock loading /> : null}

      <View style={styles.padded}>
        <Section title="Quick access">
          <View style={styles.links}>
            <QuickLink icon={<Bookmark size={18} color={colors.accent} />} label="My list" onPress={() => router.push('/watchlist')} />
            <QuickLink icon={<Clock3 size={18} color={colors.accent} />} label="History" onPress={() => router.push('/history')} />
            <QuickLink icon={<Sparkles size={18} color={colors.accent} />} label="Anime" onPress={() => router.push('/anime')} />
            {profile?.isAdmin ? (
              <QuickLink icon={<Clapperboard size={18} color={colors.accent} />} label="Admin" onPress={() => router.push('/admin')} />
            ) : null}
          </View>
        </Section>

        {continueWatching.length > 0 ? (
          <Section title="Continue watching">
            <View style={styles.continueRow}>
              {continueWatching.map((entry) => (
                <Pressable
                  key={`${entry.kind}-${entry.titleId}`}
                  style={styles.continueCard}
                  onPress={() =>
                    router.push({
                      pathname: '/player',
                      params: {
                        id: String(entry.titleId),
                        kind: entry.kind,
                        title: entry.title,
                        poster: entry.poster,
                        season: entry.season ? String(entry.season) : '',
                        episode: entry.episode ? String(entry.episode) : '',
                      },
                    })
                  }
                >
                  <Image source={{ uri: entry.poster }} style={styles.continuePoster} contentFit="cover" />
                  <Text style={styles.continueTitle} numberOfLines={1}>
                    {entry.title}
                  </Text>
                  <Text style={styles.continueMeta}>
                    {entry.season && entry.episode ? `S${entry.season} · E${entry.episode}` : entry.kind === 'tv' ? 'Series' : 'Film'}
                  </Text>
                  <ProgressBar value={entry.progress} />
                </Pressable>
              ))}
            </View>
          </Section>
        ) : null}

        <PosterRow title="Trending this week" items={trending.slice(1, 12)} />
        <PosterRow title="Films for you" items={films} />
        <PosterRow title="Series for you" items={series} />
      </View>
    </Screen>
  )
}

function QuickLink({
  icon,
  label,
  onPress,
}: {
  icon: ReactNode
  label: string
  onPress: () => void
}) {
  return (
    <Pressable style={styles.link} onPress={onPress}>
      <View style={styles.linkIcon}>{icon}</View>
      <Text style={styles.linkLabel}>{label}</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: spacing.md, paddingTop: spacing.sm, paddingBottom: spacing.md },
  padded: { paddingHorizontal: spacing.md },
  hero: { height: 420, marginBottom: spacing.md },
  heroImage: { ...StyleSheet.absoluteFill, backgroundColor: colors.surface },
  heroShade: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(8,8,10,0.35)',
  },
  heroContent: { position: 'absolute', left: spacing.md, right: spacing.md, bottom: spacing.lg },
  eyebrow: { color: colors.accent, fontSize: 11, fontWeight: '800', letterSpacing: 2, marginBottom: 8 },
  heroTitle: { color: colors.text, fontSize: 32, fontWeight: '800', marginBottom: 6 },
  heroMeta: { color: colors.text, fontSize: 12, marginBottom: 8 },
  heroOverview: { color: '#D0D0D4', fontSize: 12, lineHeight: 18, marginBottom: spacing.md },
  links: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surfaceAlt,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: radius.md,
  },
  linkIcon: { width: 20 },
  linkLabel: { color: colors.text, fontSize: 12, fontWeight: '700' },
  continueRow: { flexDirection: 'row', gap: spacing.sm },
  continueCard: { width: 116 },
  continuePoster: { width: 116, height: 174, borderRadius: radius.md, backgroundColor: colors.surfaceAlt },
  continueTitle: { color: colors.text, fontSize: 11, fontWeight: '700', marginTop: 6 },
  continueMeta: { color: colors.muted, fontSize: 10, marginTop: 2 },
})
