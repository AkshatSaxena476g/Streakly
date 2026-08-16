import { Link } from 'react-router-dom'
import type { TaskWithCompletions } from '../../lib/types'
import { buildCompletionSet, getTaskStats } from '../../lib/streak'
import { formatDate, todayString } from '../../lib/dates'

interface TaskCardProps {
  task: TaskWithCompletions
  today?: string
  /** True while this card's completion toggle is in flight. */
  toggling?: boolean
  onToggleComplete?: (task: TaskWithCompletions, completed: boolean) => void
  /** Show edit/delete actions (tasks list page). */
  showActions?: boolean
  onDelete?: (task: TaskWithCompletions) => void
}

export function TaskCard({
  task,
  today,
  toggling = false,
  onToggleComplete,
  showActions = false,
  onDelete,
}: TaskCardProps) {
  const todayStr = today ?? todayString()
  const stats = getTaskStats(task, task.completions, todayStr)
  const completedDates = buildCompletionSet(task.completions)
  const completedToday = completedDates.has(todayStr)
  const inPeriod = todayStr >= task.start_date && todayStr <= task.end_date

  let statusChip: { label: string; classes: string } | null = null
  if (todayStr > task.end_date) {
    statusChip = { label: 'Finished', classes: 'bg-gray-100 text-gray-500' }
  } else if (todayStr < task.start_date) {
    statusChip = {
      label: `Starts ${formatDate(task.start_date)}`,
      classes: 'bg-gray-100 text-gray-500',
    }
  } else if (completedToday) {
    statusChip = { label: '✓ Completed', classes: 'bg-green-100 text-green-700' }
  } else {
    statusChip = { label: '○ Pending', classes: 'bg-orange-100 text-orange-700' }
  }

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <Link to={`/tasks/${task.id}`} className="min-w-0 flex-1">
          <h3 className="truncate font-semibold">{task.title}</h3>
          {task.description && (
            <p className="mt-0.5 line-clamp-2 text-sm text-gray-500">{task.description}</p>
          )}
        </Link>
        {statusChip && (
          <span
            className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${statusChip.classes}`}
          >
            {statusChip.label}
          </span>
        )}
      </div>

      <p className="mt-3 text-sm text-gray-600">
        Day <span className="font-semibold text-gray-900">{stats.currentDay}</span> /{' '}
        {task.duration}
      </p>

      <div className="mt-2 flex items-center gap-2">
        <div className="h-2 flex-1 rounded-full bg-gray-100">
          <div
            className="h-2 rounded-full bg-orange-500 transition-all"
            style={{ width: `${stats.progressPercentage}%` }}
          />
        </div>
        <span className="w-10 text-right text-xs text-gray-500">
          {stats.progressPercentage}%
        </span>
      </div>

      <div className="mt-2 flex items-center justify-between text-sm">
        <span className="text-gray-600">
          🔥 {stats.currentStreak} day streak
        </span>
        <span className="text-gray-400">{stats.completionPercentage}% of days done</span>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        {inPeriod && onToggleComplete ? (
          completedToday ? (
            <button
              type="button"
              disabled={toggling}
              onClick={() => onToggleComplete(task, false)}
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-gray-500 transition hover:bg-gray-100 disabled:opacity-60"
            >
              {toggling ? '…' : 'Undo today'}
            </button>
          ) : (
            <button
              type="button"
              disabled={toggling}
              onClick={() => onToggleComplete(task, true)}
              className="rounded-lg bg-orange-600 px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {toggling ? 'Saving…' : 'Mark Complete'}
            </button>
          )
        ) : (
          <span className="text-sm text-gray-400">{todayStr > task.end_date ? 'Period ended' : 'Not started yet'}</span>
        )}

        {showActions && (
          <div className="flex gap-2">
            <Link
              to={`/tasks/${task.id}/edit`}
              className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
            >
              Edit
            </Link>
            <button
              type="button"
              onClick={() => onDelete?.(task)}
              className="rounded-lg border border-red-200 px-3 py-1.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
            >
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
