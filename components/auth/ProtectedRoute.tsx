'use client'

import { ReactNode } from 'react'
import { useAuth, useRoleAccess } from '@/hooks/useAuth'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

interface ProtectedRouteProps {
  children: ReactNode
  requiredRole?: string
  requiredPermission?: string
  redirectTo?: string
}

export default function ProtectedRoute({ 
  children, 
  requiredRole, 
  requiredPermission, 
  redirectTo = '/auth/signin' 
}: ProtectedRouteProps) {
  const { user, loading } = useAuth()
  const { hasPermission, userRole } = useRoleAccess()
  const router = useRouter()

  useEffect(() => {
    if (!loading) {
      // Not authenticated
      if (!user) {
        router.push(redirectTo)
        return
      }

      // Check role requirement
      if (requiredRole && userRole !== requiredRole) {
        router.push('/unauthorized')
        return
      }

      // Check permission requirement
      if (requiredPermission && !hasPermission(requiredPermission)) {
        router.push('/unauthorized')
        return
      }
    }
  }, [user, loading, userRole, requiredRole, requiredPermission, router, redirectTo, hasPermission])

  // Show loading spinner while checking auth
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    )
  }

  // Not authenticated
  if (!user) {
    return null
  }

  // Not authorized
  if (requiredRole && userRole !== requiredRole) {
    return null
  }

  if (requiredPermission && !hasPermission(requiredPermission)) {
    return null
  }

  return <>{children}</>
}