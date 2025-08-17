'use client'

import { useState, useEffect, createContext, useContext, ReactNode } from 'react'
import { User, Session } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import type { Tables } from '@/lib/supabase'

interface AuthContextType {
  user: User | null
  profile: Tables<'profiles'> | null
  userRole: string | null
  loading: boolean
  signUp: (email: string, password: string, userData: any) => Promise<{ data: any, error: any }>
  signIn: (email: string, password: string) => Promise<{ data: any, error: any }>
  signInWithGoogle: () => Promise<{ data: any, error: any }>
  signOut: () => Promise<void>
  updateProfile: (updates: any) => Promise<{ data: any, error: any }>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Tables<'profiles'> | null>(null)
  const [userRole, setUserRole] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Get initial session
    const getInitialSession = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      setUser(session?.user || null)
      
      if (session?.user) {
        await fetchUserData(session.user.id)
      }
      
      setLoading(false)
    }

    getInitialSession()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setUser(session?.user || null)
        
        if (session?.user) {
          await fetchUserData(session.user.id)
        } else {
          setProfile(null)
          setUserRole(null)
        }
        
        setLoading(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  const fetchUserData = async (userId: string) => {
    try {
      // Fetch user role from users table
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('role')
        .eq('id', userId)
        .single()

      if (userError && userError.code !== 'PGRST116') {
        throw userError
      }

      setUserRole(userData?.role || null)

      // Fetch profile data
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

      if (profileError && profileError.code !== 'PGRST116') {
        throw profileError
      }

      setProfile(profileData)
    } catch (error) {
      console.error('Error fetching user data:', error)
    }
  }

  const signUp = async (email: string, password: string, userData: any) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            first_name: userData.firstName,
            last_name: userData.lastName,
            role: userData.role
          }
        }
      })

      if (error) throw error

      // Create user record in users table
      if (data.user) {
        const { error: userError } = await supabase
          .from('users')
          .insert({
            id: data.user.id,
            email: data.user.email!,
            role: userData.role
          })

        if (userError) {
          console.error('Error creating user record:', userError)
        }

        // Create initial profile record
        const { error: profileError } = await supabase
          .from('profiles')
          .insert({
            id: data.user.id,
            first_name: userData.firstName,
            last_name: userData.lastName,
            date_of_birth: userData.dateOfBirth || null
          })

        if (profileError) {
          console.error('Error creating profile record:', profileError)
        }
      }

      return { data, error: null }
    } catch (error) {
      return { data: null, error }
    }
  }

  const signIn = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })

      if (error) throw error
      return { data, error: null }
    } catch (error) {
      return { data: null, error }
    }
  }

  const signInWithGoogle = async () => {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`
        }
      })

      if (error) throw error
      return { data, error: null }
    } catch (error) {
      return { data: null, error }
    }
  }

  const signOut = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  }

  const updateProfile = async (updates: any) => {
    if (!user) return { data: null, error: new Error('No user logged in') }

    try {
      const { data, error } = await supabase
        .from('profiles')
        .upsert({
          id: user.id,
          ...updates,
          updated_at: new Date().toISOString()
        })
        .select()
        .single()

      if (error) throw error
      
      setProfile(data)
      return { data, error: null }
    } catch (error) {
      return { data: null, error }
    }
  }

  const value = {
    user,
    profile,
    userRole,
    loading,
    signUp,
    signIn,
    signInWithGoogle,
    signOut,
    updateProfile
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

// Role-based access control hook
export const useRoleAccess = () => {
  const { user, profile, userRole } = useAuth()

  const permissions = {
    youth: [
      'create_profile',
      'upload_projects',
      'add_references',
      'respond_to_contacts',
      'view_public_profiles'
    ],
    business: [
      'search_talent',
      'view_full_profiles',
      'contact_talent',
      'bookmark_profiles',
      'access_analytics'
    ],
    university: [
      'search_students',
      'verify_profiles',
      'access_academic_records',
      'bulk_operations'
    ],
    guardian: [
      'monitor_minor_activity',
      'approve_contacts',
      'manage_privacy_settings',
      'receive_notifications'
    ]
  }

  const hasPermission = (permission: string) => {
    if (!user || !userRole) return false
    
    return permissions[userRole as keyof typeof permissions]?.includes(permission) || false
  }

  const canAccessDashboard = (dashboardType: string) => {
    if (!user || !userRole) return false
    
    return userRole === dashboardType
  }

  const canViewProfile = (targetProfile: any) => {
    if (!user || !targetProfile) return false
    
    // Own profile
    if (targetProfile.id === user.id) return true
    
    // Minor protection
    if (targetProfile.date_of_birth && isMinor(targetProfile.date_of_birth)) {
      // Guardians can view their supervised minors
      if (userRole === 'guardian') {
        return checkGuardianRelationship(user.id, targetProfile.id)
      }
      
      // Businesses/universities have limited access
      return userRole === 'business' || userRole === 'university'
    }
    
    // Public profiles
    return true
  }

  const canContact = (targetProfile: any) => {
    if (!hasPermission('contact_talent')) return false
    
    // Additional checks for minor protection
    if (targetProfile.date_of_birth && isMinor(targetProfile.date_of_birth)) {
      return false // Requires special approval process
    }
    
    return true
  }

  return {
    hasPermission,
    canAccessDashboard,
    canViewProfile,
    canContact,
    userRole
  }
}

// Minor protection utilities
export const MinorProtection = {
  calculateAge: (dateOfBirth: string) => {
    const today = new Date()
    const birthDate = new Date(dateOfBirth)
    let age = today.getFullYear() - birthDate.getFullYear()
    const monthDiff = today.getMonth() - birthDate.getMonth()
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--
    }
    
    return age
  },

  isMinor: (dateOfBirth: string) => {
    return MinorProtection.calculateAge(dateOfBirth) < 18
  },

  getProfileVisibilitySettings: (dateOfBirth: string) => {
    if (MinorProtection.isMinor(dateOfBirth)) {
      return {
        showFullProfile: false,
        requireGuardianApproval: true,
        limitContactMethods: true,
        moderateAllContent: true,
        showProtectedBadge: true
      }
    }
    
    return {
      showFullProfile: true,
      requireGuardianApproval: false,
      limitContactMethods: false,
      moderateAllContent: false,
      showProtectedBadge: false
    }
  },

  validateMinorRegistration: (profileData: any) => {
    const age = MinorProtection.calculateAge(profileData.date_of_birth)
    
    if (age < 15) {
      throw new Error('Must be at least 15 years old to register')
    }
    
    if (age < 18) {
      return {
        requiresGuardianConsent: true,
        limitedFeatures: true,
        restrictedVisibility: true,
        message: 'As you are under 18, your account will have additional privacy protections.'
      }
    }
    
    return {
      requiresGuardianConsent: false,
      limitedFeatures: false,
      restrictedVisibility: false
    }
  }
}

// Helper functions
const isMinor = (dateOfBirth: string) => {
  return MinorProtection.isMinor(dateOfBirth)
}

const checkGuardianRelationship = async (guardianId: string, youthId: string) => {
  try {
    const { data, error } = await supabase
      .from('guardian_relationships')
      .select('*')
      .eq('guardian_id', guardianId)
      .eq('youth_id', youthId)
      .eq('is_approved', true)
      .single()

    return !error && data
  } catch {
    return false
  }
}