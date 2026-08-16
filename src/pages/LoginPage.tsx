import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { LoginForm } from '../components/auth/LoginForm'
import { Loader } from '../components/ui/Loader'

export function LoginPage() {
  const { session, loading } = useAuth()

  if (loading) return <Loader />
  if (session) return <Navigate to="/dashboard" replace />

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-8">
      <LoginForm />
    </div>
  )
}
