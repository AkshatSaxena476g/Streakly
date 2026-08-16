import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { Loader } from '../ui/Loader'

/**
 * Guards private routes. While the session is being restored we show a
 * loader (so a logged-in user is never flashed to the login screen), and
 * signed-out users are redirected to /login.
 */
export function ProtectedRoute() {
  const { session, loading } = useAuth()

  if (loading) return <Loader label="Loading…" />
  if (!session) return <Navigate to="/login" replace />

  return <Outlet />
}
