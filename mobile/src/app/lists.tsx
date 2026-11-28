import { useCallback, useEffect, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { Check, Plus, Trash2, X } from 'lucide-react-native'
import { Button, Input, PageTitle, Screen, StateBlock } from '@/components/ui'
import { useAuth } from '@/context/useAuth'
import { useLibrary } from '@/context/useLibrary'
import {
  addListItem,
  createUserList,
  deleteUserList,
  fetchUserLists,
  removeListItem,
} from '@/lib/data'
import type { CustomList } from '@/lib/types'
import { colors, radius, spacing } from '@/theme'

export default function ListsScreen() {
  const { user } = useAuth()
  const { watchlist } = useLibrary()
  const [lists, setLists] = useState<CustomList[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [isPublic, setIsPublic] = useState(false)

  const load = useCallback(async () => {
    await Promise.resolve()
    if (!user) return
    setLoading(true)
    setError(null)
    try {
      setLists(await fetchUserLists(user.id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load lists')
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    void Promise.resolve().then(() => {
      void load()
    })
  }, [load])

  if (!user) {
    return (
      <Screen>
        <PageTitle title="Custom lists" subtitle="Sign in to build and save your own collections." />
        <StateBlock empty />
      </Screen>
    )
  }

  const create = async () => {
    if (!name.trim()) return
    await createUserList(user.id, {
      name: name.trim(),
      description: description.trim(),
      isPublic,
    })
    setName('')
    setDescription('')
    setIsPublic(false)
    await load()
  }

  return (
    <Screen>
      <PageTitle title="Custom lists" subtitle={`${lists.length} ${lists.length === 1 ? 'collection' : 'collections'} in your library.`} />
      <View style={styles.card}>
        <Input label="List name" value={name} onChangeText={setName} placeholder="e.g. Rainy night films" />
        <Input label="Description" value={description} onChangeText={setDescription} placeholder="Optional" />
        <Pressable style={styles.publicRow} onPress={() => setIsPublic((value) => !value)}>
          <View style={[styles.checkbox, isPublic && styles.checkboxActive]}>
            {isPublic ? <Check size={13} color={colors.bg} /> : null}
          </View>
          <Text style={styles.publicLabel}>Make this list public</Text>
        </Pressable>
        <Button label="Create list" onPress={() => create().catch(() => setError('Could not create list'))} disabled={!name.trim()} />
      </View>

      {error ? <StateBlock error={error} onRetry={load} /> : null}
      {loading ? <StateBlock loading /> : null}
      {!loading && !error && lists.length === 0 ? <StateBlock empty /> : null}

      {lists.map((list) => (
        <View key={list.id} style={styles.listCard}>
          <View style={styles.listHeader}>
            <View style={styles.listHeading}>
              <Text style={styles.listName}>{list.name}</Text>
              <Text style={styles.listMeta}>
                {list.isPublic ? 'Public' : 'Private'} · {list.items.length} titles
              </Text>
            </View>
            <Pressable
              style={styles.delete}
              onPress={() => deleteUserList(user.id, list.id).then(load).catch(() => {})}
              accessibilityLabel={`Delete ${list.name}`}
            >
              <Trash2 size={15} color={colors.danger} />
            </Pressable>
          </View>
          {list.description ? <Text style={styles.listDescription}>{list.description}</Text> : null}

          {list.items.map((item) => (
            <View key={`${item.kind}-${item.id}`} style={styles.item}>
              <Text style={styles.itemTitle} numberOfLines={1}>{item.title}</Text>
              <Pressable
                onPress={() => removeListItem(user.id, list.id, item.kind, item.id).then(load).catch(() => {})}
                accessibilityLabel={`Remove ${item.title}`}
              >
                <X size={15} color={colors.muted} />
              </Pressable>
            </View>
          ))}

          {watchlist.length > 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.addRow}>
              {watchlist
                .filter((saved) => !list.items.some((item) => item.kind === saved.kind && item.id === saved.id))
                .map((saved) => (
                  <Pressable
                    key={`${saved.kind}-${saved.id}`}
                    style={styles.addChip}
                    onPress={() => addListItem(user.id, list.id, saved).then(load).catch(() => {})}
                  >
                    <Plus size={12} color={colors.accent} />
                    <Text style={styles.addChipText} numberOfLines={1}>{saved.title}</Text>
                  </Pressable>
                ))}
            </ScrollView>
          ) : null}
        </View>
      ))}
    </Screen>
  )
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surfaceAlt, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md },
  publicRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: spacing.md },
  checkbox: { width: 20, height: 20, borderRadius: 5, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  checkboxActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  publicLabel: { color: colors.text, fontSize: 13 },
  listCard: { backgroundColor: colors.surfaceAlt, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm },
  listHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  listHeading: { flex: 1 },
  listName: { color: colors.text, fontSize: 16, fontWeight: '800' },
  listMeta: { color: colors.muted, fontSize: 11, marginTop: 2 },
  listDescription: { color: colors.muted, fontSize: 12, marginTop: 6 },
  delete: { padding: 6 },
  item: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border },
  itemTitle: { flex: 1, color: colors.text, fontSize: 12, marginRight: spacing.sm },
  addRow: { gap: 8, marginTop: spacing.sm, paddingBottom: 4 },
  addChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.surface, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 7, maxWidth: 190 },
  addChipText: { color: colors.text, fontSize: 11 },
})
