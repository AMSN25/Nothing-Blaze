import { createContext } from 'react'
import type { Kind } from '@/lib/tmdb'
import type { HistoryEntry, WatchEntry } from '@/lib/types'

export interface LibraryContextValue {
  watchlist: WatchEntry[]
  history: HistoryEntry[]
  loading: boolean
  isSaved: (kind: Kind, id: number) => boolean
  toggleWatchlist: (entry: WatchEntry) => Promise<void>
  recordWatch: (
    item: { id: number; kind: Kind; title: string; poster: string },
    playback?: { season?: number | null; episode?: number | null },
  ) => Promise<void>
  updateProgress: (
    kind: Kind,
    id: number,
    progress: number,
    playback?: { season?: number | null; episode?: number | null },
  ) => Promise<void>
  clearHistory: () => Promise<void>
  refresh: () => Promise<void>
}

export const LibraryContext = createContext<LibraryContextValue | null>(null)
