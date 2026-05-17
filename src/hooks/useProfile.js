import { useState, useEffect } from 'react'
import { useAuth, useUser } from '@clerk/react'
import { supabase } from '../lib/supabase'

export function useProfile() {
  const { isLoaded, userId } = useAuth()
  const { user } = useUser()
  const [profile, setProfile] = useState(null)
  const [profileLoading, setProfileLoading] = useState(true)

  useEffect(() => {
    let active = true

    async function syncProfile() {
      if (!isLoaded) return

      if (!userId || !user) {
        if (active) {
          setProfile(null)
          setProfileLoading(false)
        }
        return
      }

      if (active) setProfileLoading(true)

      const { data: existing, error: existingError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

      if (!active) return

      if (!existingError && existing) {
        setProfile(existing)
        setProfileLoading(false)
        return
      }

      const { data: created, error: createError } = await supabase
        .from('profiles')
        .upsert(
          [
            {
              id: userId,
              full_name: user.fullName || user.firstName || 'User',
              role: 'user'
            }
          ],
          { onConflict: 'id' }
        )
        .select()
        .single()

      if (!active) return

      if (!createError && created) {
        setProfile(created)
      } else {
        console.error('Profile sync failed', createError || existingError)
      }

      setProfileLoading(false)
    }

    syncProfile()

    return () => {
      active = false
    }
  }, [isLoaded, userId, user])

  return { profile, profileLoading, isAdmin: profile?.role === 'admin' }
}