import { Pressable, StyleSheet, Text, View } from 'react-native'
import { router } from 'expo-router'
import { Image } from 'expo-image'
import { Play } from 'lucide-react-native'
import { Button, PageTitle, ProgressBar, Screen, StateBlock } from '@/components/ui'
import { useLibrary } from '@/context/useLibrary'
import { colors, radius, spacing } from '@/theme'

export default function HistoryScreen() {
  const { history, loading, clearHistory } = useLibrary()

  return (
    <Screen>
      <PageTitle title="Watch history" subtitle="Pick up where you left off." />
      {history.length > 0 ? (
        <Button label="Clear history" onPress={() => clearHistory().catch(() => {})} variant="danger" />
      ) : null}
      {loading ? <StateBlock loading /> : null}
      {!loading && history.length === 0 ? <StateBlock empty /> : null}
      <View style={styles.list}>
        {history.map((entry) => (
          <Pressable
            key={`${entry.kind}-${entry.titleId}`}
            style={styles.row}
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
            <Image source={{ uri: entry.poster }} style={styles.poster} contentFit="cover" />
            <View style={styles.info}>
              <Text style={styles.title} numberOfLines={1}>{entry.title}</Text>
              <Text style={styles.meta}>
                {entry.season && entry.episode ? `S${entry.season} · E${entry.episode}` : entry.kind === 'tv' ? 'Series' : 'Film'}
                {' · '}{entry.progress}% watched
              </Text>
              <ProgressBar value={entry.progress} />
            </View>
            <Play size={16} color={colors.accent} />
          </Pressable>
        ))}
      </View>
      {history.length > 0 ? (
        <Text style={styles.note}>Clearing history removes Continue Watching progress.</Text>
      ) : null}
    </Screen>
  )
}

const styles = StyleSheet.create({
  list: { marginTop: spacing.md, gap: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    padding: spacing.sm,
  },
  poster: { width: 54, height: 76, borderRadius: radius.sm, backgroundColor: colors.border },
  info: { flex: 1 },
  title: { color: colors.text, fontSize: 13, fontWeight: '700' },
  meta: { color: colors.muted, fontSize: 11, marginTop: 3, marginBottom: 6 },
  note: { color: colors.muted, fontSize: 10, marginTop: spacing.md, textAlign: 'center' },
})
