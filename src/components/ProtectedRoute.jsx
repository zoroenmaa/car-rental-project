import { useAuth } from '@clerk/react'
import { Navigate, Outlet } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { useProfile } from '../hooks/useProfile'

export default function ProtectedRoute({ requireAdmin = false }) {
  const { isLoaded, userId } = useAuth()
  const { profileLoading, isAdmin } = useProfile()

  if (!isLoaded || profileLoading) {
    return (
      <div className="panel page-enter mx-auto mt-8 max-w-xl p-10 text-center">
        <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-sky-200 border-t-sky-600" />
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Verifying Access</p>
      </div>
    )
  }

  if (!userId) {
    return (
      <div className="panel page-enter mx-auto mt-8 max-w-xl p-10 text-center">
        <ShieldAlert className="mx-auto mb-4 text-amber-600" size={32} />
        <h2 className="heading-display text-2xl font-bold">Sign in required</h2>
        <p className="mt-2 text-slate-600">Please log in from the top navigation to continue.</p>
      </div>
    )
  }

  if (requireAdmin && !isAdmin) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}