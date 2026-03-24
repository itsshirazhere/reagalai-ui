import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { useAuthStore } from '../../store/auth'
import { authMe } from '../../lib/api'

export default function RequireAuth({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, accessToken, setUser, logout } = useAuthStore()
  const [validating, setValidating] = useState(isAuthenticated && !useAuthStore.getState().user)

  useEffect(() => {
    if (!isAuthenticated || !accessToken) return
    if (useAuthStore.getState().user) return // already have user

    authMe()
      .then((u) => setUser(u))
      .catch(() => { logout(); })
      .finally(() => setValidating(false))
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  if (!isAuthenticated) return <Navigate to="/login" replace />

  if (validating) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-bg dark:bg-dark-bg">
        <Loader2 size={28} className="animate-spin text-brand-500" />
      </div>
    )
  }

  return <>{children}</>
}
