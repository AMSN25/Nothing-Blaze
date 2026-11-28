import { useCallback, useEffect, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Image } from 'expo-image'
import { ExternalLink, Play, Star } from 'lucide-react-native'
import * as WebBrowser from 'expo-web-browser'
import { Button, PosterRow, Screen, Section, StateBlock } from '@/components/ui'
import { useAuth } from '@/context/useAuth'
import { useLibrary } from '@/context/useLibrary'
import { deleteRating, fetchRatings, saveRating } from '@/lib/data'
import { fetchDetails, fetchEpisodes, type Episode, type Kind, type TitleDetails } from '@/lib/tmdb'
import type { RatingEntry } from '@/lib/types'
import { colors, radius, spacing } from '@/theme'

export default function DetailsScreen() {
  const params = useLocalSearchParams<{ id?: string; kind?: string }>()
  const kind: Kind = params.kind === 'tv' ? 'tv' : 'movie'
  const id = Number(params.id ?? 0)
  const { user, profile } = useAuth()
  const { isSaved, toggleWatchlist, recordWatch } = useLibrary()

  const [details, setDetails] = useState<TitleDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [ratings, setRatings] = useState<RatingEntry[]>([])
  const [myScore, setMyScore] = useState(0)
  const [review, setReview] = useState('')
  const [season, setSeason] = useState(1)
  const [episodes, setEpisodes] = useState<Episode[]>([])

  const loadRatings = useCallback(async () => {
    if (!id) return
    const rows = await fetchRatings(kind, id)
    setRatings(rows)
    setMyScore(rows.find((row) => row.userId === user?.id)?.score ?? 0)
  }, [id, kind, user?.id])

  useEffect(() => {
    if (!id) return
    let active = true
    const run = async () => {
      await Promise.resolve()
      if (!active) return
      setLoading(true)
      setError(null)
      try {
        const data = await fetchDetails(kind, id)
        if (!active) return
        setDetails(data)
        if (data.kind === 'tv' && data.seasons.length > 0) setSeason(data.seasons[0].number)
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Could not load title')
      } finally {
        if (active) setLoading(false)
      }
      void loadRatings().catch(() => setRatings([]))
    }
    void run()
    return () => {
      active = false
    }
  }, [id, kind, loadRatings])

  useEffect(() => {
    if (kind !== 'tv' || !id) return
    fetchEpisodes(id, season)
      .then(setEpisodes)
      .catch(() => setEpisodes([]))
  }, [id, kind, season])

  if (loading) return <Screen><StateBlock loading /></Screen>
  if (error || !details) return <Screen><StateBlock error={error ?? 'Title not found'} /></Screen>

  const saved = isSaved(kind, id)
  const entry = {
    id,
    kind,
    title: details.title,
    poster: details.poster,
    year: details.year,
    rating: details.rating,
  }

  const openPlayer = (playback?: { season?: number; episode?: number }) => {
    recordWatch(entry, playback).catch(() => {})
    const minutes =
      kind === 'tv'
        ? episodes.find((item) => item.number === playback?.episode)?.runtime ?? 45
        : Number(/^(\d+) min$/.exec(details.runtime)?.[1] ?? 120)

    router.push({
      pathname: '/player',
      params: {
        id: String(id),
        kind,
        title: details.title,
        poster: details.poster,
        season: playback?.season ? String(playback.season) : '',
        episode: playback?.episode ? String(playback.episode) : '',
        minutes: String(minutes),
      },
    })
  }

  return (
    <Screen padded={false}>
      <View style={styles.hero}>
        <Image source={{ uri: details.backdrop }} style={StyleSheet.absoluteFill} contentFit="cover" />
        <View style={styles.shade} />
        <View style={styles.heroContent}>
          <Text style={styles.eyebrow}>{details.tagline || (kind === 'tv' ? 'SERIES' : 'FILM')}</Text>
          <Text style={styles.title}>{details.title}</Text>
          <Text style={styles.meta}>
            <Star size={13} color={colors.accent} /> {details.rating} · {details.year} · {details.runtime} · {details.language}
          </Text>
          <Text style={styles.overview}>{details.overview || 'No synopsis available.'}</Text>
          <View style={styles.actions}>
            <View style={styles.action}>
              <Button label="Watch" onPress={() => openPlayer()} />
            </View>
            <View style={styles.action}>
              <Button
                label={saved ? 'In my list' : 'My list'}
                variant="secondary"
                onPress={() => toggleWatchlist(entry).catch(() => {})}
              />
            </View>
          </View>
          {details.trailerKey ? (
            <Pressable
              style={styles.trailer}
              onPress={() => WebBrowser.openBrowserAsync(`https://www.youtube.com/watch?v=${details.trailerKey}`)}
            >
              <ExternalLink size={16} color={colors.text} />
              <Text style={styles.trailerText}>Watch trailer</Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      <View style={styles.padded}>
        <Section title="Your rating">
          <View style={styles.scoreRow}>
            {Array.from({ length: 10 }, (_, index) => index + 1).map((score) => (
              <Pressable
                key={score}
                style={[styles.score, myScore === score && styles.scoreActive]}
                onPress={() => setMyScore(score)}
              >
                <Text style={[styles.scoreText, myScore === score && styles.scoreTextActive]}>{score}</Text>
              </Pressable>
            ))}
          </View>
          <TextInput
            value={review}
            onChangeText={setReview}
            placeholder="Add a short review (optional)"
            placeholderTextColor={colors.muted}
            multiline
            style={styles.review}
          />
          <Button
            label={user ? 'Save rating' : 'Sign in to rate'}
            onPress={async () => {
              if (!user || !myScore) return
              await saveRating(user.id, kind, id, myScore, review.trim(), {
                name: profile?.name ?? 'CineBlaze member',
                avatar: profile?.avatar ?? '',
              })
              await loadRatings()
            }}
          />
          {myScore && user ? (
            <Button
              label="Delete my rating"
              variant="secondary"
              onPress={async () => {
                await deleteRating(user.id, kind, id)
                setMyScore(0)
                await loadRatings()
              }}
            />
          ) : null}
          {ratings.length > 0 ? (
            <View style={styles.reviews}>
              {ratings.slice(0, 3).map((item) => (
                <View key={item.id} style={styles.reviewItem}>
                  <Text style={styles.reviewAuthor}>{item.authorName} · {item.score}/10</Text>
                  {item.review ? <Text style={styles.reviewBody}>{item.review}</Text> : null}
                </View>
              ))}
            </View>
          ) : null}
        </Section>

        {kind === 'tv' && details.seasons.length > 0 ? (
          <Section title="Episodes">
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.seasons}>
              {details.seasons.map((item) => (
                <Pressable
                  key={item.id}
                  style={[styles.seasonChip, season === item.number && styles.seasonChipActive]}
                  onPress={() => setSeason(item.number)}
                >
                  <Text style={[styles.seasonText, season === item.number && styles.seasonTextActive]}>
                    S{item.number}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
            {episodes.map((episode) => (
              <Pressable
                key={episode.id}
                style={styles.episode}
                onPress={() => openPlayer({ season: episode.season, episode: episode.number })}
              >
                <Image source={{ uri: episode.still }} style={styles.still} contentFit="cover" />
                <View style={styles.episodeInfo}>
                  <Text style={styles.episodeTitle}>E{episode.number} · {episode.name}</Text>
                  <Text style={styles.episodeMeta}>{episode.rating} ★ · {episode.airDate}</Text>
                  <Text style={styles.episodeOverview} numberOfLines={2}>{episode.overview}</Text>
                </View>
                <Play size={16} color={colors.accent} />
              </Pressable>
            ))}
          </Section>
        ) : null}

        {details.cast.length > 0 ? (
          <Section title="Cast">
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.castRow}>
              {details.cast.map((person) => (
                <View key={person.id} style={styles.castItem}>
                  <Image source={{ uri: person.profile }} style={styles.castImage} contentFit="cover" />
                  <Text style={styles.castName} numberOfLines={1}>{person.name}</Text>
                  <Text style={styles.castRole} numberOfLines={1}>{person.character}</Text>
                </View>
              ))}
            </ScrollView>
          </Section>
        ) : null}

        <PosterRow title="More like this" items={details.similar} />
        <View style={styles.spacer} />
        <Text style={styles.imageCredit}>Posters and backdrops via TMDB</Text>
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  hero: { height: 500, justifyContent: 'flex-end' },
  shade: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(8,8,10,0.45)' },
  heroContent: { paddingHorizontal: spacing.md, paddingBottom: spacing.md },
  eyebrow: { color: colors.accent, fontSize: 11, fontWeight: '800', letterSpacing: 2, marginBottom: 8 },
  title: { color: colors.text, fontSize: 30, fontWeight: '800', marginBottom: 6 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 5, color: colors.text, fontSize: 12, marginBottom: 8 },
  overview: { color: '#D0D0D4', fontSize: 12, lineHeight: 18, marginBottom: spacing.md },
  actions: { flexDirection: 'row', gap: spacing.sm },
  action: { flex: 1 },
  trailer: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: spacing.sm },
  trailerText: { color: colors.text, fontSize: 12 },
  padded: { paddingHorizontal: spacing.md },
  scoreRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginBottom: spacing.sm },
  score: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: radius.sm, backgroundColor: colors.surfaceAlt },
  scoreActive: { backgroundColor: colors.accent },
  scoreText: { color: colors.text, fontSize: 12, fontWeight: '700' },
  scoreTextActive: { color: colors.bg },
  review: { backgroundColor: colors.surfaceAlt, borderRadius: radius.md, padding: spacing.sm, color: colors.text, minHeight: 70, marginBottom: spacing.sm, textAlignVertical: 'top' },
  reviews: { marginTop: spacing.md, gap: spacing.sm },
  reviewItem: { backgroundColor: colors.surfaceAlt, borderRadius: radius.md, padding: spacing.sm },
  reviewAuthor: { color: colors.accent, fontSize: 11, fontWeight: '700' },
  reviewBody: { color: colors.muted, fontSize: 12, marginTop: 4 },
  seasons: { flexGrow: 0, marginBottom: spacing.sm },
  seasonChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: colors.surfaceAlt, marginRight: 8 },
  seasonChipActive: { backgroundColor: colors.accent },
  seasonText: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  seasonTextActive: { color: colors.bg },
  episode: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: 8 },
  still: { width: 100, height: 60, borderRadius: radius.sm, backgroundColor: colors.surfaceAlt },
  episodeInfo: { flex: 1 },
  episodeTitle: { color: colors.text, fontSize: 12, fontWeight: '700' },
  episodeMeta: { color: colors.muted, fontSize: 10, marginTop: 2 },
  episodeOverview: { color: colors.muted, fontSize: 10, marginTop: 3 },
  castRow: { gap: spacing.sm },
  castItem: { width: 90 },
  castImage: { width: 80, height: 80, borderRadius: radius.md, backgroundColor: colors.surfaceAlt },
  castName: { color: colors.text, fontSize: 11, fontWeight: '700', marginTop: 5 },
  castRole: { color: colors.muted, fontSize: 10 },
  spacer: { height: spacing.md },
  imageCredit: { color: colors.muted, fontSize: 10, textAlign: 'center' },
})
