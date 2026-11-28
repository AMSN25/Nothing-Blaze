import AsyncStorage from '@react-native-async-storage/async-storage'
import type { HistoryEntry, WatchEntry } from './types'

const WATCHLIST_KEY = 'cineblaze.guest.watchlist'
const HISTORY_KEY = 'cineblaze.guest.history'

async function read<T>(key: string): Promise<T[]> {
  try {
    const raw = await AsyncStorage.getItem(key)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as T[]) : []
  } catch {
    return []
  }
}

async function write<T>(key: string, value: T[]): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value))
}

export const loadGuestWatchlist = () => read<WatchEntry>(WATCHLIST_KEY)
export const saveGuestWatchlist = (entries: WatchEntry[]) => write(WATCHLIST_KEY, entries)
export const loadGuestHistory = () => read<HistoryEntry>(HISTORY_KEY)
export const saveGuestHistory = (entries: HistoryEntry[]) => write(HISTORY_KEY, entries)
