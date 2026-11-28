import { useCallback, useEffect, useState, type ReactNode } from 'react'
import {
  addWatchlistEntry,
  clearHistory as clearRemoteHistory,
  fetchHistory,
  fetchWatchlist,
  recordHistory,
  removeWatchlistEntry,
  saveWatchProgress,
} from '@/lib/data'
import { loadGuestHistory, loadGuestWatchlist, saveGuestHistory, saveGuestWatchlist } from '@/lib/storage'
import type { Kind } from '@/lib/tmdb'
import type { HistoryEntry, WatchEntry } from '@/lib/types'
import { useAuth } from './useAuth'
import { LibraryContext } from './library-context'

export function LibraryProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [watchlist, setWatchlist] = useState<WatchEntry[]>([])
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    await Promise.resolve()
    setLoading(true)
    const userId = user?.id
    try {
      if (userId) {
        const [remoteWatchlist, remoteHistory] = await Promise.all([
          fetchWatchlist(userId),
          fetchHistory(userId),
        ])
        setWatchlist(remoteWatchlist)
        setHistory(remoteHistory)
      } else {
        const [guestWatchlist, guestHistory] = await Promise.all([
          loadGuestWatchlist(),
          loadGuestHistory(),
        ])
        setWatchlist(guestWatchlist)
        setHistory(guestHistory)
      }
    } finally {
      setLoading(false)
    }
  }, [user?.id])

  useEffect(() => {
    void Promise.resolve().then(() => {
      void refresh()
    })
  }, [refresh])

  const isSaved = (kind: Kind, id: number) => watchlist.some((item) => item.kind === kind && item.id === id)

  const toggleWatchlist = async (entry: WatchEntry) => {
    const alreadySaved = isSaved(entry.kind, entry.id)
    if (user) {
      if (alreadySaved) await removeWatchlistEntry(user.id, entry.kind, entry.id)
      else await addWatchlistEntry(user.id, entry)
    } else {
      const next = alreadySaved
        ? watchlist.filter((item) => !(item.kind === entry.kind && item.id === entry.id))
        : [entry, ...watchlist]
      setWatchlist(next)
      await saveGuestWatchlist(next)
    }
    await refresh()
  }

  const recordWatch = async (
    item: { id: number; kind: Kind; title: string; poster: string },
    playback?: { season?: number | null; episode?: number | null },
  ) => {
    if (user) {
      await recordHistory(user.id, item, playback)
    } else {
      const entry: HistoryEntry = {
        titleId: item.id,
        kind: item.kind,
        title: item.title,
        poster: item.poster,
        at: new Date().toISOString(),
        progress: 0,
        season: playback?.season ?? null,
        episode: playback?.episode ?? null,
      }
      const next = [
        entry,
        ...history.filter((row) => !(row.kind === item.kind && row.titleId === item.id)),
      ].slice(0, 50)
      setHistory(next)
      await saveGuestHistory(next)
    }
    await refresh()
  }

  const updateProgress = async (
    kind: Kind,
    id: number,
    progress: number,
    playback?: { season?: number | null; episode?: number | null },
  ) => {
    if (user) {
      await saveWatchProgress(user.id, kind, id, progress)
      return
    }
    const next = history.map((row) =>
      row.kind === kind && row.titleId === id
        ? {
            ...row,
            progress,
            at: new Date().toISOString(),
            season: playback?.season ?? row.season,
            episode: playback?.episode ?? row.episode,
          }
        : row,
    )
    setHistory(next)
    await saveGuestHistory(next)
  }

  const clearHistory = async () => {
    if (user) await clearRemoteHistory(user.id)
    else await saveGuestHistory([])
    await refresh()
  }

  return (
    <LibraryContext.Provider
      value={{
        watchlist,
        history,
        loading,
        isSaved,
        toggleWatchlist,
        recordWatch,
        updateProgress,
        clearHistory,
        refresh,
      }}
    >
      {children}
    </LibraryContext.Provider>
  )
}
