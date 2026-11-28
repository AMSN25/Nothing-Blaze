import { Pressable, StyleSheet, View } from 'react-native'
import { X } from 'lucide-react-native'
import { PageTitle, PosterCard, Screen, StateBlock } from '@/components/ui'
import { useLibrary } from '@/context/useLibrary'
import { colors, spacing } from '@/theme'

export default function WatchlistScreen() {
  const { watchlist, loading, toggleWatchlist } = useLibrary()

  return (
    <Screen>
      <PageTitle title="My list" subtitle={`${watchlist.length} saved ${watchlist.length === 1 ? 'title' : 'titles'} across devices.`} />
      {loading ? <StateBlock loading /> : null}
      {!loading && watchlist.length === 0 ? (
        <StateBlock empty />
      ) : (
        <View style={styles.grid}>
          {watchlist.map((item) => (
            <View key={`${item.kind}-${item.id}`} style={styles.cell}>
              <PosterCard item={item} width={150} />
              <Pressable
                style={styles.remove}
                onPress={() => toggleWatchlist(item).catch(() => {})}
                accessibilityLabel={`Remove ${item.title}`}
              >
                <X size={13} color={colors.bg} />
              </Pressable>
            </View>
          ))}
        </View>
      )}
    </Screen>
  )
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'flex-start' },
  cell: { position: 'relative' },
  remove: {
    position: 'absolute',
    top: 6,
    right: 13,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
