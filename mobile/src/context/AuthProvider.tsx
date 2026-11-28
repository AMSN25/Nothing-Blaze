import { useEffect, useState, type ReactNode } from 'react'
import { supabase } from '@/lib/supabase'
import { fetchMaintenance, fetchProfile, setMaintenanceValue, updateProfileRecord } from '@/lib/data'
import type { UserProfile } from '@/lib/types'
import type { User } from '@supabase/supabase-js'
import { AuthContext } from './auth-context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [maintenance, setMaintenanceEnabled] = useState(false)

  const refreshProfile = async () => {
    if (!user) {
      setProfile(null)
      return
    }
    const next = await fetchProfile(user.id)
    setProfile(next)
  }

  useEffect(() => {
    let active = true
    supabase.auth.getSession().then(({ data }) => {
      if (active) {
        setUser(data.session?.user ?? null)
        setLoading(false)
      }
    })
    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setUser(session?.user ?? null)
    })
    return () => {
      active = false
      subscription.subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    fetchMaintenance()
      .then(setMaintenanceEnabled)
      .catch(() => setMaintenanceEnabled(false))
  }, [user])

  useEffect(() => {
    let active = true
    const userId = user?.id
    const run = async () => {
      await Promise.resolve()
      if (!userId) {
        if (active) setProfile(null)
        return
      }
      try {
        const next = await fetchProfile(userId)
        if (active) setProfile(next)
      } catch {
        if (active) setProfile(null)
      }
    }
    void run()
    return () => {
      active = false
    }
  }, [user?.id])

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
  }

  const signUp = async (email: string, password: string, name: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { display_name: name } },
    })
    if (error) throw error
    return data.session ? 'signed-in' : 'confirm-email'
  }

  const signOut = async () => {
    await supabase.auth.signOut()
    setProfile(null)
  }

  const refreshMaintenance = async () => {
    setMaintenanceEnabled(await fetchMaintenance())
  }

  const setMaintenance = async (enabled: boolean) => {
    await setMaintenanceValue(enabled)
    setMaintenanceEnabled(enabled)
  }

  const updateProfile = async (name: string) => {
    if (!user) return
    await updateProfileRecord(user.id, { name })
    await refreshProfile()
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        maintenance,
        signIn,
        signUp,
        signOut,
        refreshProfile,
        refreshMaintenance,
        setMaintenance,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
