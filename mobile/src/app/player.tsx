import { useEffect, useRef, useState } from 'react'
import { AppState, Pressable, StyleSheet, Text, View } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Image } from 'expo-image'
import { ExternalLink, Play } from 'lucide-react-native'
import * as WebBrowser from 'expo-web-browser'
import { Button, PageTitle, ProgressBar, Screen, StateBlock } from '@/components/ui'
import { useLibrary } from '@/context/useLibrary'
import { STREAM_PROVIDERS, streamUrl } from '@/lib/streaming'
import type { Kind } from '@/lib/tmdb'
import { colors, radius, spacing } from '@/theme'

export default function PlayerScreen() {
  const params = useLocalSearchParams<{
    id?: string
    kind?: string
    title?: string
    poster?: string
    season?: string
    episode?: string
    minutes?: string
  }>()
  const kind: Kind = params.kind === 'tv' ? 'tv' : 'movie'
  const id = Number(params.id ?? 0)
  const title = params.title ?? 'Now watching'
  const poster = params.poster ?? ''
  const season = Number(params.season ?? 1) || 1
  const episode = Number(params.episode ?? 1) || 1
  const minutes = Math.max(1, Number(params.minutes ?? (kind === 'tv' ? 45 : 120)) || 45)
  const { recordWatch, updateProgress } = useLibrary()

  const [progress, setProgress] = useState(0)
  const startedAt = useRef(0)
  const recorded = useRef(false)
  const updateProgressRef = useRef(updateProgress)

  useEffect(() => {
    updateProgressRef.current = updateProgress
  }, [updateProgress])

  useEffect(() => {
    if (!id || recorded.current) return
    recorded.current = true
    recordWatch({ id, kind, title, poster }, { season, episode }).catch(() => {})
  }, [id, kind, title, poster, season, episode, recordWatch])

  useEffect(() => {
    startedAt.current = Date.now()
    const save = () => {
      const elapsedSeconds = (Date.now() - startedAt.current) / 1000
      if (elapsedSeconds < 1) return
      const next = Math.min(100, Math.max(1, Math.round((elapsedSeconds / (minutes * 60)) * 100)))
      setProgress(next)
      void updateProgressRef.current(kind, id, next, { season, episode }).catch(() => {})
    }
    const timer = setInterval(save, 15_000)
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') save()
    })
    return () => {
      clearInterval(timer)
      subscription.remove()
      save()
    }
  }, [kind, id, minutes, season, episode])

  if (!id) {
    return (
      <Screen>
        <StateBlock error="This player link is missing a title." />
      </Screen>
    )
  }

  const openSource = async (url: string) => {
    await WebBrowser.openBrowserAsync(url, {
      toolbarColor: colors.surface,
      controlsColor: colors.accent,
      showTitle: true,
    })
  }

  return (
    <Screen>
      <PageTitle
        title={title}
        subtitle={kind === 'tv' ? `Season ${season} · Episode ${episode}` : 'Film'}
      />

      <View style={styles.stage}>
        {poster ? (
          <Image source={{ uri: poster }} style={styles.poster} contentFit="cover" cachePolicy="memory-disk" />
        ) : null}
        <View style={styles.stageShade} />
        <View style={styles.stageContent}>
          <View style={styles.playIcon}>
            <Play size={28} color={colors.bg} fill={colors.bg} />
          </View>
          <Text style={styles.stageTitle}>Playback opens in your browser</Text>
          <Text style={styles.stageCopy}>
            Sources are embedded web players. CineBlaze tracks time spent here as Continue Watching progress.
          </Text>
          <ProgressBar value={progress} />
          <Text style={styles.progressLabel}>{progress}% watched</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Choose a source</Text>
      <View style={styles.sources}>
        {STREAM_PROVIDERS.map((provider, index) => {
          const url = streamUrl(provider, kind, id, season, episode)
          return (
            <Pressable
              key={provider.id}
              style={styles.source}
              onPress={() => openSource(url).catch(() => {})}
            >
              <View style={styles.sourceIcon}>
                <ExternalLink size={17} color={colors.accent} />
              </View>
              <View style={styles.sourceInfo}>
                <Text style={styles.sourceName}>
                  {index === 0 ? 'Primary · ' : ''}{provider.name}
                </Text>
                <Text style={styles.sourceNote}>{provider.note}</Text>
              </View>
              <Text style={styles.sourceGo}>Open ›</Text>
            </Pressable>
          )
        })}
      </View>

      <View style={styles.spacer} />
      <Button label="Done" onPress={() => router.back()} variant="secondary" />
    </Screen>
  )
}

const styles = StyleSheet.create({
  stage: { height: 300, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.surfaceAlt, justifyContent: 'flex-end' },
  poster: { ...StyleSheet.absoluteFill },
  stageShade: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(8,8,10,0.78)' },
  stageContent: { padding: spacing.md },
  playIcon: {
    width: 52,
    height: 52,
    borderRadius: 999,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  stageTitle: { color: colors.text, fontSize: 17, fontWeight: '800' },
  stageCopy: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 6, marginBottom: spacing.md },
  progressLabel: { color: colors.muted, fontSize: 10, marginTop: 5 },
  sectionTitle: { color: colors.text, fontSize: 17, fontWeight: '700', marginTop: spacing.lg, marginBottom: spacing.sm },
  sources: { gap: spacing.sm },
  source: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  sourceIcon: { width: 22, alignItems: 'center' },
  sourceInfo: { flex: 1 },
  sourceName: { color: colors.text, fontSize: 13, fontWeight: '700' },
  sourceNote: { color: colors.muted, fontSize: 11, marginTop: 2 },
  sourceGo: { color: colors.accent, fontSize: 12, fontWeight: '700' },
  spacer: { height: spacing.md },
})
