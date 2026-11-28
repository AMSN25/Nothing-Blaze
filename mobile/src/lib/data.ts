import { supabase } from './supabase'
import type { Kind } from './tmdb'
import type { CustomList, HistoryEntry, RatingEntry, UserProfile, WatchEntry } from './types'

const mapProfile = (row: any): UserProfile => ({
  id: row.id,
  email: row.email,
  name: row.display_name || row.email.split('@')[0],
  avatar: row.avatar_url ?? '',
  createdAt: row.created_at,
  isAdmin: row.role === 'admin',
})

export async function fetchProfile(id: string): Promise<UserProfile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id,email,display_name,avatar_url,role,created_at')
    .eq('id', id)
    .maybeSingle()
  if (error) throw new Error(error.message)
  return data ? mapProfile(data) : null
}

export async function updateProfileRecord(
  id: string,
  updates: { name?: string; avatar?: string },
): Promise<void> {
  const patch: { display_name?: string; avatar_url?: string } = {}
  if (updates.name !== undefined) patch.display_name = updates.name
  if (updates.avatar !== undefined) patch.avatar_url = updates.avatar
  const { error } = await supabase.from('profiles').update(patch).eq('id', id)
  if (error) throw new Error(error.message)
}

export async function fetchMaintenance(): Promise<boolean> {
  const { data, error } = await supabase
    .from('site_settings')
    .select('value')
    .eq('key', 'maintenance')
    .maybeSingle()
  if (error) throw new Error(error.message)
  return (data?.value as { enabled?: boolean } | null)?.enabled === true
}

export async function setMaintenanceValue(enabled: boolean): Promise<void> {
  const { error } = await supabase.from('site_settings').upsert({
    key: 'maintenance',
    value: { enabled },
    updated_at: new Date().toISOString(),
  })
  if (error) throw new Error(error.message)
}

export async function fetchProfiles(): Promise<UserProfile[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id,email,display_name,avatar_url,role,created_at')
    .order('created_at', { ascending: true })
  if (error) throw new Error(error.message)
  return (data ?? []).map(mapProfile)
}

export async function fetchAdminCounts(): Promise<Record<string, { lists: number; history: number }>> {
  const [lists, history] = await Promise.all([
    supabase.from('lists').select('user_id'),
    supabase.from('watch_history').select('user_id'),
  ])
  if (lists.error) throw new Error(lists.error.message)
  if (history.error) throw new Error(history.error.message)

  const counts: Record<string, { lists: number; history: number }> = {}
  const ensure = (id: string) => {
    if (!counts[id]) counts[id] = { lists: 0, history: 0 }
    return counts[id]
  }
  for (const row of lists.data ?? []) ensure(row.user_id).lists += 1
  for (const row of history.data ?? []) ensure(row.user_id).history += 1
  return counts
}

export async function setProfileAdmin(id: string, isAdmin: boolean): Promise<void> {
  const { error } = await supabase
    .from('profiles')
    .update({ role: isAdmin ? 'admin' : 'user' })
    .eq('id', id)
  if (error) throw new Error(error.message)
}

export async function fetchWatchlist(userId: string): Promise<WatchEntry[]> {
  const { data, error } = await supabase
    .from('watchlist')
    .select('kind,title_id,title,poster,year,rating')
    .eq('user_id', userId)
    .order('added_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []).map((row: any) => ({
    id: Number(row.title_id),
    kind: row.kind as Kind,
    title: row.title,
    poster: row.poster,
    year: row.year,
    rating: row.rating,
  }))
}

export async function addWatchlistEntry(userId: string, entry: WatchEntry): Promise<void> {
  const { error } = await supabase.from('watchlist').upsert(
    {
      user_id: userId,
      kind: entry.kind,
      title_id: entry.id,
      title: entry.title,
      poster: entry.poster,
      year: entry.year,
      rating: entry.rating,
    },
    { onConflict: 'user_id,kind,title_id', ignoreDuplicates: true },
  )
  if (error) throw new Error(error.message)
}

export async function removeWatchlistEntry(userId: string, kind: Kind, titleId: number): Promise<void> {
  const { error } = await supabase
    .from('watchlist')
    .delete()
    .eq('user_id', userId)
    .eq('kind', kind)
    .eq('title_id', titleId)
  if (error) throw new Error(error.message)
}

export async function fetchHistory(userId: string): Promise<HistoryEntry[]> {
  const { data, error } = await supabase
    .from('watch_history')
    .select('title_id,kind,title,poster,watched_at,progress,season,episode')
    .eq('user_id', userId)
    .order('watched_at', { ascending: false })
    .limit(50)
  if (error) throw new Error(error.message)
  return (data ?? []).map((row: any) => ({
    titleId: Number(String(row.title_id).slice(row.kind.length + 1)),
    kind: row.kind as Kind,
    title: row.title,
    poster: row.poster,
    at: row.watched_at,
    progress: row.progress ?? 0,
    season: row.season ?? null,
    episode: row.episode ?? null,
  }))
}

export async function recordHistory(
  userId: string,
  item: { id: number; kind: Kind; title: string; poster: string },
  playback?: { season?: number | null; episode?: number | null },
): Promise<void> {
  const { error } = await supabase.from('watch_history').upsert(
    {
      user_id: userId,
      title_id: `${item.kind}-${item.id}`,
      kind: item.kind,
      title: item.title,
      poster: item.poster,
      watched_at: new Date().toISOString(),
      season: playback?.season ?? null,
      episode: playback?.episode ?? null,
    },
    { onConflict: 'user_id,title_id' },
  )
  if (error) throw new Error(error.message)
}

export async function saveWatchProgress(
  userId: string,
  kind: Kind,
  titleId: number,
  progress: number,
): Promise<void> {
  const { error } = await supabase
    .from('watch_history')
    .update({ progress: Math.min(100, Math.max(0, Math.round(progress))) })
    .eq('user_id', userId)
    .eq('title_id', `${kind}-${titleId}`)
  if (error) throw new Error(error.message)
}

export async function clearHistory(userId: string): Promise<void> {
  const { error } = await supabase.from('watch_history').delete().eq('user_id', userId)
  if (error) throw new Error(error.message)
}

export async function fetchRatings(kind: Kind, titleId: number): Promise<RatingEntry[]> {
  const { data, error } = await supabase
    .from('ratings')
    .select('id,user_id,kind,title_id,score,review,author_name')
    .eq('kind', kind)
    .eq('title_id', titleId)
    .order('created_at', { ascending: false })
    .limit(50)
  if (error) throw new Error(error.message)
  return (data ?? []).map((row: any) => ({
    id: row.id,
    userId: row.user_id,
    kind: row.kind as Kind,
    titleId: Number(row.title_id),
    score: row.score,
    review: row.review ?? '',
    authorName: row.author_name || 'CineBlaze member',
  }))
}

export async function saveRating(
  userId: string,
  kind: Kind,
  titleId: number,
  score: number,
  review: string,
  author: { name: string; avatar: string },
): Promise<void> {
  const { error } = await supabase.from('ratings').upsert(
    {
      user_id: userId,
      kind,
      title_id: titleId,
      score,
      review,
      author_name: author.name,
      author_avatar: author.avatar,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,kind,title_id' },
  )
  if (error) throw new Error(error.message)
}

export async function deleteRating(userId: string, kind: Kind, titleId: number): Promise<void> {
  const { error } = await supabase
    .from('ratings')
    .delete()
    .eq('user_id', userId)
    .eq('kind', kind)
    .eq('title_id', titleId)
  if (error) throw new Error(error.message)
}

export async function fetchUserLists(userId: string): Promise<CustomList[]> {
  const { data: rows, error } = await supabase
    .from('lists')
    .select('id,name,description,is_public')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false })
  if (error) throw new Error(error.message)
  const listRows = rows ?? []
  if (listRows.length === 0) return []

  const { data: itemRows, error: itemError } = await supabase
    .from('list_items')
    .select('list_id,kind,title_id,title,year,poster')
    .in(
      'list_id',
      listRows.map((row: any) => row.id),
    )
    .order('position', { ascending: true })
  if (itemError) throw new Error(itemError.message)

  return listRows.map((row: any) => ({
    id: row.id,
    name: row.name,
    description: row.description ?? '',
    isPublic: row.is_public,
    items: (itemRows ?? [])
      .filter((item: any) => item.list_id === row.id)
      .map((item: any) => ({
        id: Number(item.title_id),
        kind: item.kind as Kind,
        title: item.title,
        poster: item.poster,
        year: item.year,
        rating: '',
      })),
  }))
}

export async function createUserList(
  userId: string,
  data: { name: string; description: string; isPublic: boolean },
): Promise<void> {
  const { error } = await supabase.from('lists').insert({
    user_id: userId,
    name: data.name,
    description: data.description,
    is_public: data.isPublic,
  })
  if (error) throw new Error(error.message)
}

export async function deleteUserList(userId: string, id: string): Promise<void> {
  const { error } = await supabase.from('lists').delete().eq('id', id).eq('user_id', userId)
  if (error) throw new Error(error.message)
}

export async function addListItem(userId: string, listId: string, item: WatchEntry): Promise<void> {
  const { data: list } = await supabase
    .from('lists')
    .select('id')
    .eq('id', listId)
    .eq('user_id', userId)
    .maybeSingle()
  if (!list) return

  const { count } = await supabase
    .from('list_items')
    .select('id', { count: 'exact', head: true })
    .eq('list_id', listId)

  const { error } = await supabase.from('list_items').upsert(
    {
      list_id: listId,
      kind: item.kind,
      title_id: item.id,
      title: item.title,
      year: item.year,
      poster: item.poster,
      position: count ?? 0,
    },
    { onConflict: 'list_id,kind,title_id', ignoreDuplicates: true },
  )
  if (error) throw new Error(error.message)
}

export async function removeListItem(userId: string, listId: string, kind: Kind, titleId: number): Promise<void> {
  const { data: list } = await supabase
    .from('lists')
    .select('id')
    .eq('id', listId)
    .eq('user_id', userId)
    .maybeSingle()
  if (!list) return
  const { error } = await supabase
    .from('list_items')
    .delete()
    .eq('list_id', listId)
    .eq('kind', kind)
    .eq('title_id', titleId)
  if (error) throw new Error(error.message)
}
