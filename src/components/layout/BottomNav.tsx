import { Link, NavLink } from 'react-router-dom'

const items = [
  { to: '/dashboard', label: 'Home', icon: '🏠' },
  { to: '/tasks', label: 'Tasks', icon: '📋' },
  { to: '/settings', label: 'Settings', icon: '⚙️' },
]

/** Touch-friendly bottom navigation, shown on mobile only. */
export function BottomNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900 sm:hidden">
      <div className="mx-auto flex h-16 max-w-3xl items-stretch">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-1 flex-col items-center justify-center gap-0.5 text-xs font-medium transition ${
                isActive
                  ? 'text-orange-600 dark:text-orange-400'
                  : 'text-gray-500 dark:text-gray-400'
              }`
            }
          >
            <span className="text-xl" aria-hidden>
              {item.icon}
            </span>
            {item.label}
          </NavLink>
        ))}
        <Link
          to="/tasks/new"
          className="flex flex-1 flex-col items-center justify-center gap-0.5 text-xs font-medium text-gray-500 transition dark:text-gray-400"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-600 text-lg text-white" aria-hidden>
            +
          </span>
          New
        </Link>
      </div>
    </nav>
  )
}
