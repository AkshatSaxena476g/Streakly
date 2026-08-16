import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { BottomNav } from './BottomNav'

/**
 * Shared layout for all authenticated pages: sticky header with navigation
 * (inline links on desktop), the content column, and a touch-friendly
 * bottom nav on mobile.
 */
export function AppShell() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await signOut()
    // The auth listener will also redirect via ProtectedRoute; navigating
    // explicitly keeps the transition immediate.
    navigate('/login')
  }

  const navLinkClasses = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-1.5 text-sm font-medium transition ${
      isActive ? 'bg-orange-50 text-orange-700' : 'text-gray-600 hover:bg-gray-100'
    }`

  return (
    <div className="flex min-h-screen flex-col pb-16 sm:pb-0">
      <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-3xl items-center justify-between px-4">
          <Link to="/dashboard" className="flex items-center gap-1.5 text-lg font-bold">
            <span aria-hidden>🔥</span>
            Streakly
          </Link>

          <div className="hidden items-center gap-1 sm:flex">
            <NavLink to="/dashboard" className={navLinkClasses}>
              Dashboard
            </NavLink>
            <NavLink to="/tasks" className={navLinkClasses}>
              Tasks
            </NavLink>
            <NavLink to="/settings" className={navLinkClasses}>
              Settings
            </NavLink>
          </div>

          <div className="flex items-center gap-3">
            {user && (
              <span className="hidden max-w-40 truncate text-sm text-gray-500 lg:block">
                {user.email}
              </span>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">
        <Outlet />
      </main>

      <BottomNav />
    </div>
  )
}
