import { createContext } from 'react'
import type { User } from '@supabase/supabase-js'
import type { UserProfile } from '@/lib/types'

export interface AuthContextValue {
  user: User | null
  profile: UserProfile | null
  loading: boolean
  maintenance: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string, name: string) => Promise<'signed-in' | 'confirm-email'>
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
  refreshMaintenance: () => Promise<void>
  setMaintenance: (enabled: boolean) => Promise<void>
  updateProfile: (name: string) => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
