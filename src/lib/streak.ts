// Streak and statistics engine — pure functions, no I/O.
//
// Rules (kept explicit so they are easy to reason about):
// - A day is "completed" if a task_completions row exists for it.
// - A future day can NEVER break the current streak; it has not happened yet.
// - Current streak: consecutive completed days ending TODAY, or ending
//   YESTERDAY if today is still pending (not yet marked). If neither today
//   nor yesterday is completed, the current streak is 0.
// - Longest streak: the longest run of consecutive completed days from the
//   start date up to today (only days that have actually occurred).
// - After the task period ends, the streak still counts up to the end date.

import type { Task, TaskCompletion } from './types'
import { addDays, daysBetween, todayString } from './dates'

export type DayStatus = 'completed' | 'missed' | 'pending' | 'future'

export interface TaskStats {
  /** Consecutive completed days ending today or yesterday. */
  currentStreak: number
  /** Longest run of completed days so far. */
  longestStreak: number
  /** Completed days inside the scheduled window (start .. today, capped at end). */
  completedDays: number
  /** Scheduled days that have occurred so far (start .. min(today, end)). */
  scheduledDays: number
  /** scheduledDays - completedDays. */
  remainingDays: number
  /** completedDays / scheduledDays (0 when nothing is scheduled yet). */
  completionPercentage: number
  /** Position in the period as a percent of total duration (for progress bars). */
  progressPercentage: number
  /** 1-based day number of today within the period, capped at duration. */
  currentDay: number
  /** True once the whole period is in the past. */
  isExpired: boolean
}

/** A set of completed date strings, for O(1) lookups. */
export function buildCompletionSet(completions: TaskCompletion[]): Set<string> {
  return new Set(completions.filter((c) => c.completed).map((c) => c.date))
}

/** Status of a single date within a task period. */
export function getDayStatus(
  date: string,
  completedDates: Set<string>,
  today: string,
): DayStatus {
  if (date > today) return 'future'
  if (completedDates.has(date)) return 'completed'
  if (date < today) return 'missed'
  return 'pending'
}

function countStreakBackwards(
  anchorDate: string,
  completedDates: Set<string>,
  startDate: string,
): number {
  let count = 0
  let date = anchorDate
  while (date >= startDate && completedDates.has(date)) {
    count++
    date = addDays(date, -1)
  }
  return count
}

export function getTaskStats(
  task: Pick<Task, 'start_date' | 'end_date' | 'duration'>,
  completions: TaskCompletion[],
  today: string = todayString(),
): TaskStats {
  const completedDates = buildCompletionSet(completions)

  // Only days that have occurred count toward stats. Before the start date
  // nothing is scheduled; after the end date the stats freeze at the end.
  const effectiveToday = today > task.end_date ? task.end_date : today

  const scheduledDays =
    effectiveToday >= task.start_date
      ? daysBetween(task.start_date, effectiveToday) + 1
      : 0

  let completedDays = 0
  let longestStreak = 0
  let run = 0

  let date = task.start_date
  while (date <= effectiveToday) {
    if (completedDates.has(date)) {
      completedDays++
      run++
      if (run > longestStreak) longestStreak = run
    } else {
      run = 0
    }
    date = addDays(date, 1)
  }

  // Current streak must end at today (if completed) or yesterday (if today
  // is still pending). A gap anywhere before that resets it.
  let currentStreak = 0
  if (completedDates.has(effectiveToday)) {
    currentStreak = countStreakBackwards(effectiveToday, completedDates, task.start_date)
  } else if (effectiveToday > task.start_date) {
    const yesterday = addDays(effectiveToday, -1)
    if (completedDates.has(yesterday)) {
      currentStreak = countStreakBackwards(yesterday, completedDates, task.start_date)
    }
  }

  const completionPercentage =
    scheduledDays > 0 ? Math.round((completedDays / scheduledDays) * 100) : 0
  const progressPercentage = Math.min(
    100,
    Math.round((scheduledDays / task.duration) * 100),
  )

  return {
    currentStreak,
    longestStreak,
    completedDays,
    scheduledDays,
    remainingDays: Math.max(0, scheduledDays - completedDays),
    completionPercentage,
    progressPercentage,
    currentDay: scheduledDays,
    isExpired: task.end_date < today,
  }
}
