import { useState } from 'react'
import { Link } from 'react-router-dom'
import { StreakSummary } from '../components/tasks/StreakSummary'
import { TaskCard } from '../components/tasks/TaskCard'
import { Loader } from '../components/ui/Loader'
import { useTasks } from '../hooks/useTasks'
import { setDayCompleted } from '../lib/tasks'
import type { TaskWithCompletions } from '../lib/types'
import { todayString } from '../lib/dates'

export function DashboardPage() {
  const today = todayString()
  const { tasks, loading, error, refresh } = useTasks()
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const active = tasks.filter((t) => t.end_date >= today)
  const started = active.filter((t) => t.start_date <= today)
  const pendingToday = started.filter(
    (t) => !t.completions.some((c) => c.completed && c.date === today),
  )

  async function handleToggle(task: TaskWithCompletions, complete: boolean) {
    setTogglingId(task.id)
    setActionError(null)
    try {
      await setDayCompleted(task.id, today, complete)
      await refresh()
    } catch (e) {
      setActionError(e instanceof Error ? e.message : 'Failed to update the task.')
    } finally {
      setTogglingId(null)
    }
  }

  if (loading) return <Loader />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Dashboard</h1>
        <Link
          to="/tasks/new"
          className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-700"
        >
          + New task
        </Link>
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">
          {error}
        </p>
      )}
      {actionError && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">
          {actionError}
        </p>
      )}

      <StreakSummary tasks={tasks} today={today} />

      <section>
        <h2 className="mb-3 text-lg font-semibold">Today's tasks</h2>
        {pendingToday.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white py-10 text-center dark:border-gray-800 dark:bg-gray-900">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {started.length === 0
                ? 'Nothing due today. Enjoy the rest of your day!'
                : 'All done for today — great job! 🎉'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {pendingToday.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                today={today}
                toggling={togglingId === task.id}
                onToggleComplete={handleToggle}
              />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Active tasks</h2>
        {active.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white py-10 text-center dark:border-gray-800 dark:bg-gray-900">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              No active tasks.{' '}
              <Link to="/tasks/new" className="font-medium text-orange-600 hover:underline dark:text-orange-400">
                Create your first one
              </Link>
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {active.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                today={today}
                toggling={togglingId === task.id}
                onToggleComplete={handleToggle}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
