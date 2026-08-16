import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { TaskCalendar } from '../components/tasks/TaskCalendar'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { Loader } from '../components/ui/Loader'
import { useTask } from '../hooks/useTasks'
import { deleteTask, setDayCompleted } from '../lib/tasks'
import { buildCompletionSet, getTaskStats } from '../lib/streak'
import { formatDate, todayString } from '../lib/dates'

export function TaskDetailsPage() {
  const { taskId } = useParams<{ taskId: string }>()
  const navigate = useNavigate()
  const today = todayString()
  const { task, loading, notFound, refresh } = useTask(taskId)
  const [toggling, setToggling] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleteBusy, setDeleteBusy] = useState(false)

  async function handleToggle(complete: boolean) {
    if (!task) return
    setToggling(true)
    setActionError(null)
    try {
      await setDayCompleted(task.id, today, complete)
      await refresh()
    } catch (e) {
      setActionError(e instanceof Error ? e.message : 'Failed to update the task.')
    } finally {
      setToggling(false)
    }
  }

  async function handleConfirmDelete() {
    if (!task) return
    setDeleteBusy(true)
    try {
      await deleteTask(task.id)
      navigate('/tasks')
    } catch (e) {
      setActionError(e instanceof Error ? e.message : 'Failed to delete the task.')
      setDeleteBusy(false)
      setConfirmDelete(false)
    }
  }

  if (loading) return <Loader />

  if (notFound || !task) {
    return (
      <div className="rounded-2xl border border-dashed border-gray-300 bg-white py-16 text-center dark:border-gray-800 dark:bg-gray-900">
        <p className="text-sm text-gray-500 dark:text-gray-400">This task does not exist.</p>
        <Link to="/tasks" className="mt-2 inline-block text-sm font-medium text-orange-600 hover:underline dark:text-orange-400">
          Back to tasks
        </Link>
      </div>
    )
  }

  const stats = getTaskStats(task, task.completions, today)
  const completedToday = buildCompletionSet(task.completions).has(today)
  const inPeriod = today >= task.start_date && today <= task.end_date

  const statCards = [
    { label: 'Current streak', value: `${stats.currentStreak} 🔥` },
    { label: 'Longest streak', value: `${stats.longestStreak} 🔥` },
    { label: 'Completion', value: `${stats.completionPercentage}%` },
    { label: 'Completed days', value: `${stats.completedDays} / ${task.duration}` },
    { label: 'Remaining days', value: String(stats.remainingDays) },
  ]

  return (
    <div className="space-y-6">
      <Link to="/tasks" className="text-sm font-medium text-orange-600 hover:underline dark:text-orange-400">
        ← All tasks
      </Link>

      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-bold">{task.title}</h1>
            {task.description && (
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{task.description}</p>
            )}
          </div>
          <div className="flex shrink-0 gap-2">
            <Link
              to={`/tasks/${task.id}/edit`}
              className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Edit
            </Link>
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="rounded-lg border border-red-200 px-3 py-1.5 text-sm font-medium text-red-600 transition hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/40"
            >
              Delete
            </button>
          </div>
        </div>

        <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
          {formatDate(task.start_date)} → {formatDate(task.end_date)} · {task.duration} days
        </p>

        {actionError && (
          <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">
            {actionError}
          </p>
        )}

        {inPeriod && (
          <button
            type="button"
            disabled={toggling}
            onClick={() => handleToggle(!completedToday)}
            className={`mt-4 w-full rounded-lg px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto ${
              completedToday
                ? 'border border-gray-300 text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800'
                : 'bg-orange-600 text-white hover:bg-orange-700'
            }`}
          >
            {toggling
              ? 'Saving…'
              : completedToday
                ? 'Undo today\'s completion'
                : 'Mark today complete'}
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {statCards.map((s) => (
          <div key={s.label} className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-400 dark:text-gray-500">{s.label}</p>
            <p className="mt-1 text-xl font-bold text-gray-900 dark:text-gray-100">{s.value}</p>
          </div>
        ))}
      </div>

      <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <h2 className="mb-4 text-lg font-semibold">History</h2>
        <TaskCalendar task={task} today={today} />
      </section>

      <ConfirmDialog
        open={confirmDelete}
        title={`Delete "${task.title}"?`}
        message="This permanently deletes the task and all of its completion history. This cannot be undone."
        confirmLabel={deleteBusy ? 'Deleting…' : 'Delete'}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  )
}
