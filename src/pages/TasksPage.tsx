import { useState } from 'react'
import { Link } from 'react-router-dom'
import { TaskCard } from '../components/tasks/TaskCard'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { Loader } from '../components/ui/Loader'
import { useTasks } from '../hooks/useTasks'
import { deleteTask, setDayCompleted } from '../lib/tasks'
import type { TaskWithCompletions } from '../lib/types'
import { todayString } from '../lib/dates'

type Tab = 'active' | 'completed'

export function TasksPage() {
  const today = todayString()
  const { tasks, loading, error, refresh } = useTasks()
  const [tab, setTab] = useState<Tab>('active')
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<TaskWithCompletions | null>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)

  const active = tasks.filter((t) => t.end_date >= today)
  const completed = tasks.filter((t) => t.end_date < today)
  const visible = tab === 'active' ? active : completed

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

  async function handleConfirmDelete() {
    if (!deleting) return
    setDeleteBusy(true)
    try {
      await deleteTask(deleting.id)
      setDeleting(null)
      await refresh()
    } catch (e) {
      setActionError(e instanceof Error ? e.message : 'Failed to delete the task.')
    } finally {
      setDeleteBusy(false)
    }
  }

  if (loading) return <Loader />

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <h1 className="text-xl font-bold">Tasks</h1>
        <Link
          to="/tasks/new"
          className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-700"
        >
          + New task
        </Link>
      </div>

      <div className="mb-4 flex gap-1 rounded-lg bg-gray-100 p-1 dark:bg-gray-800">
        {(
          [
            ['active', `Active (${active.length})`],
            ['completed', `Finished (${completed.length})`],
          ] as [Tab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition ${
              tab === key
                ? 'bg-white text-gray-900 shadow-sm dark:bg-gray-900 dark:text-gray-100'
                : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">
          {error}
        </p>
      )}
      {actionError && (
        <p role="alert" className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">
          {actionError}
        </p>
      )}

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white py-16 text-center dark:border-gray-800 dark:bg-gray-900">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {tab === 'active'
              ? 'No active tasks. Create one to start a streak!'
              : 'No finished tasks yet.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              today={today}
              toggling={togglingId === task.id}
              onToggleComplete={handleToggle}
              showActions
              onDelete={setDeleting}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={deleting !== null}
        title={`Delete "${deleting?.title}"?`}
        message="This permanently deletes the task and all of its completion history. This cannot be undone."
        confirmLabel={deleteBusy ? 'Deleting…' : 'Delete'}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  )
}
