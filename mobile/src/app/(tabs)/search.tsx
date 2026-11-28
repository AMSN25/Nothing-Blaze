import { useEffect, useState } from 'react'
import { StyleSheet, TextInput, View } from 'react-native'
import { Search } from 'lucide-react-native'
import { PageTitle, PosterCard, Screen, StateBlock } from '@/components/ui'
import { searchTitles, type TitleSummary } from '@/lib/tmdb'
import { colors, radius, spacing } from '@/theme'

export default function SearchScreen() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<TitleSummary[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    const term = query.trim()

    const run = async () => {
      await Promise.resolve()
      if (!active) return
      if (!term) {
        setResults([])
        setError(null)
        setLoading(false)
        return
      }
      setLoading(true)
      setError(null)
      await new Promise((resolve) => setTimeout(resolve, 350))
      if (!active) return
      try {
        const rows = await searchTitles(term)
        if (active) setResults(rows)
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Search failed')
      } finally {
        if (active) setLoading(false)
      }
    }

    void run()
    return () => {
      active = false
    }
  }, [query])

  return (
    <Screen>
      <PageTitle title="Search" subtitle="Find a film, series or person in the TMDB catalogue." />
      <View style={styles.field}>
        <Search size={18} color={colors.muted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Try Blade Runner or Studio Ghibli"
          placeholderTextColor={colors.muted}
          style={styles.input}
          autoCapitalize="none"
        />
      </View>

      {error ? <StateBlock error={error} /> : null}
      {!error && loading ? <StateBlock loading /> : null}
      {!error && !loading && query.trim() && results.length === 0 ? (
        <StateBlock empty />
      ) : null}

      <View style={styles.grid}>
        {results.map((item) => (
          <PosterCard key={`${item.kind}-${item.id}`} item={item} width={150} />
        ))}
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: spacing.md,
  },
  input: { flex: 1, color: colors.text, fontSize: 14 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'flex-start' },
})
