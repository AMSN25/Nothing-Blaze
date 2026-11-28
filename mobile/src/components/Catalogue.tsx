import { useCallback, useEffect, useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { fetchDiscover, fetchGenres, type Genre, type Kind, type TitleSummary } from '@/lib/tmdb'
import { spacing } from '@/theme'
import { Button, Chip, PosterCard, StateBlock } from './ui'

export function Catalogue({
  kind,
  title,
  fixedGenre,
}: {
  kind: Kind
  title: string
  fixedGenre?: number
}) {
  const [genres, setGenres] = useState<Genre[]>([])
  const [genre, setGenre] = useState<number | 'all'>('all')
  const [items, setItems] = useState<TitleSummary[]>([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(
    async (nextPage: number, selectedGenre: number | 'all') => {
      await Promise.resolve()
      setLoading(nextPage === 1)
      setError(null)
      try {
        const result = await fetchDiscover(kind, {
          page: nextPage,
          genre: fixedGenre ?? selectedGenre,
        })
        setItems((current) => (nextPage === 1 ? result.items : [...current, ...result.items]))
        setPage(result.page)
        setTotalPages(result.totalPages)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not load catalogue')
      } finally {
        setLoading(false)
      }
    },
    [kind, fixedGenre],
  )

  useEffect(() => {
    if (!fixedGenre) {
      fetchGenres(kind)
        .then(setGenres)
        .catch(() => setGenres([]))
    }
  }, [kind, fixedGenre])

  useEffect(() => {
    void Promise.resolve().then(() => {
      void load(1, genre)
    })
  }, [genre, load])

  return (
    <View style={styles.wrap}>
      {!fixedGenre ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips}>
          <Chip label="All" active={genre === 'all'} onPress={() => setGenre('all')} />
          {genres.map((item) => (
            <Chip
              key={item.id}
              label={item.name}
              active={genre === item.id}
              onPress={() => setGenre(item.id)}
            />
          ))}
        </ScrollView>
      ) : null}

      {error ? <StateBlock error={error} onRetry={() => load(1, genre)} /> : null}
      {!error && items.length === 0 ? <StateBlock loading={loading} empty={!loading} /> : null}

      <View style={styles.grid}>
        {items.map((item) => (
          <PosterCard key={`${item.kind}-${item.id}`} item={item} width={150} />
        ))}
      </View>

      {page < totalPages ? (
        <Button label="Load more" onPress={() => load(page + 1, genre)} variant="secondary" />
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md },
  chips: { flexGrow: 0 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'flex-start' },
})
