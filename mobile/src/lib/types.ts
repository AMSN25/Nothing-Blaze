import type { Kind } from './tmdb'

export interface WatchEntry {
  id: number
  kind: Kind
  title: string
  poster: string
  year: string
  rating: string
}

export interface HistoryEntry {
  titleId: number
  kind: Kind
  title: string
  poster: string
  at: string
  progress: number
  season: number | null
  episode: number | null
}

export interface UserProfile {
  id: string
  email: string
  name: string
  avatar: string
  createdAt: string
  isAdmin: boolean
}

export interface RatingEntry {
  id: string
  userId: string
  kind: Kind
  titleId: number
  score: number
  review: string
  authorName: string
}

export interface CustomList {
  id: string
  name: string
  description: string
  isPublic: boolean
  items: WatchEntry[]
}
