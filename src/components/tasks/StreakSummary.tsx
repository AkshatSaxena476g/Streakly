import type { TaskWithCompletions } from '../../lib/types'
import { buildCompletionSet, getTaskStats } from '../../lib/streak'
import { todayString } from '../../lib/dates'

interface StreakSummaryProps {
  tasks: TaskWithCompletions[]
  today?: string
}

export function StreakSummary({ tasks, today }: StreakSummaryProps) {
  const todayStr = today ?? todayString()

  let overallStreak = 0
  let totalCompleted = 0
  let totalScheduled = 0
  let activeCount = 0
  let todayPending = 0
  let todayCompleted = 0

  for (const task of tasks) {
    const stats = getTaskStats(task, task.completions, todayStr)
    overallStreak = Math.max(overallStreak, stats.currentStreak)
    totalCompleted += stats.completedDays
    totalScheduled += stats.scheduledDays

    if (task.end_date >= todayStr) activeCount++
    const completedDates = buildCompletionSet(task.completions)
    if (todayStr >= task.start_date && todayStr <= task.end_date) {
      if (completedDates.has(todayStr)) todayCompleted++
      else todayPending++
    }
  }

  const overallCompletion =
    totalScheduled > 0 ? Math.round((totalCompleted / totalScheduled) * 100) : 0

  const stats: { label: string; value: string; accent?: boolean }[] = [
    { label: 'Overall streak', value: `${overallStreak} 🔥`, accent: true },
    { label: 'Active tasks', value: String(activeCount) },
    { label: 'Pending today', value: String(todayPending) },
    { label: 'Done today', value: String(todayCompleted) },
    { label: 'Completion', value: `${overallCompletion}%` },
  ]

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {stats.map((s) => (
        <div
          key={s.label}
          className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900"
        >
          <p className="text-xs font-medium uppercase tracking-wide text-gray-400 dark:text-gray-500">
            {s.label}
          </p>
          <p
            className={`mt-1 text-2xl font-bold ${
              s.accent ? 'text-orange-600 dark:text-orange-400' : 'text-gray-900 dark:text-gray-100'
            }`}
          >
            {s.value}
          </p>
        </div>
      ))}
    </div>
  )
}
