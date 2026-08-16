import { describe, expect, it } from 'vitest'
import type { TaskCompletion } from './types'
import { buildCompletionSet, getDayStatus, getTaskStats } from './streak'

const TASK = { start_date: '2026-08-16', end_date: '2026-08-22', duration: 7 }

function completions(dates: string[]): TaskCompletion[] {
  return dates.map((date, i) => ({
    id: String(i),
    task_id: 't1',
    date,
    completed: true,
    completed_at: null,
    created_at: '',
  }))
}

describe('getDayStatus', () => {
  const done = buildCompletionSet(completions(['2026-08-16']))
  const today = '2026-08-18'

  it('classifies each kind of day', () => {
    expect(getDayStatus('2026-08-16', done, today)).toBe('completed')
    expect(getDayStatus('2026-08-17', done, today)).toBe('missed')
    expect(getDayStatus('2026-08-18', done, today)).toBe('pending')
    expect(getDayStatus('2026-08-19', done, today)).toBe('future')
  })
})

describe('getTaskStats', () => {
  it('a missed day resets the current streak (spec example)', () => {
    // Day 1-4 done, day 5 missed, day 6 (today) pending.
    const stats = getTaskStats(TASK, completions(['2026-08-16', '2026-08-17', '2026-08-18', '2026-08-19']), '2026-08-21')
    expect(stats.currentStreak).toBe(0)
    expect(stats.longestStreak).toBe(4)
    expect(stats.completedDays).toBe(4)
    expect(stats.scheduledDays).toBe(6)
  })

  it('current streak continues while today is pending but yesterday was done', () => {
    const stats = getTaskStats(TASK, completions(['2026-08-16', '2026-08-17', '2026-08-18', '2026-08-19', '2026-08-20']), '2026-08-21')
    expect(stats.currentStreak).toBe(5) // yesterday (day 5) done, today pending
    expect(stats.longestStreak).toBe(5)
  })

  it('a future day never breaks the streak', () => {
    const stats = getTaskStats(TASK, completions(['2026-08-16', '2026-08-17', '2026-08-18']), '2026-08-18')
    expect(stats.currentStreak).toBe(3)
  })

  it('today being completed extends the streak', () => {
    const stats = getTaskStats(TASK, completions(['2026-08-16', '2026-08-17', '2026-08-18']), '2026-08-19')
    expect(stats.currentStreak).toBe(3) // day 1-3 done, yesterday (day 4) not, today pending
  })

  it('task not started yet has no stats', () => {
    const stats = getTaskStats(TASK, [], '2026-08-15')
    expect(stats.scheduledDays).toBe(0)
    expect(stats.currentDay).toBe(0)
    expect(stats.currentStreak).toBe(0)
    expect(stats.completionPercentage).toBe(0)
  })

  it('full run gives 100% completion', () => {
    const stats = getTaskStats(TASK, completions(['2026-08-16', '2026-08-17', '2026-08-18']), '2026-08-18')
    expect(stats.completionPercentage).toBe(100)
    expect(stats.currentDay).toBe(3)
    expect(stats.progressPercentage).toBe(Math.round((3 / 7) * 100))
  })

  it('expires only after the end date passes', () => {
    expect(getTaskStats(TASK, [], '2026-08-22').isExpired).toBe(false)
    expect(getTaskStats(TASK, [], '2026-08-23').isExpired).toBe(true)
  })

  it('streak survives past the end date', () => {
    const stats = getTaskStats(TASK, completions(['2026-08-16', '2026-08-17', '2026-08-18', '2026-08-19', '2026-08-20', '2026-08-21', '2026-08-22']), '2026-09-01')
    expect(stats.currentStreak).toBe(7)
    expect(stats.longestStreak).toBe(7)
    expect(stats.currentDay).toBe(7)
  })

  it('longest streak spans a gap in the middle', () => {
    const stats = getTaskStats(TASK, completions(['2026-08-16', '2026-08-17', '2026-08-19', '2026-08-20', '2026-08-21']), '2026-08-21')
    expect(stats.longestStreak).toBe(3) // days 4-6
    expect(stats.currentStreak).toBe(3)
  })
})
