// Local-date helpers.
//
// Streakly stores dates as "YYYY-MM-DD" strings in the user's LOCAL
// timezone. This module is the only place that converts between strings and
// Date objects — never use Date.toISOString() for calendar math elsewhere,
// because it returns UTC and causes off-by-one day bugs.

const DAY_MS = 24 * 60 * 60 * 1000

/** Format a Date as "YYYY-MM-DD" in local time. */
export function toDateString(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** Parse "YYYY-MM-DD" into a local Date at midnight. */
export function parseDateString(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** Today's date as "YYYY-MM-DD" in the user's local timezone. */
export function todayString(): string {
  return toDateString(new Date())
}

/** Add (or subtract, with negative days) days to a date string. */
export function addDays(dateStr: string, days: number): string {
  const date = parseDateString(dateStr)
  date.setDate(date.getDate() + days)
  return toDateString(date)
}

/**
 * Whole days from a to b (b - a). Math.round absorbs daylight-saving
 * shifts where a calendar day is 23 or 25 hours long.
 */
export function daysBetween(a: string, b: string): number {
  return Math.round(
    (parseDateString(b).getTime() - parseDateString(a).getTime()) / DAY_MS,
  )
}

/** Human-readable date, e.g. "Aug 16, 2026". */
export function formatDate(dateStr: string): string {
  return parseDateString(dateStr).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

/** e.g. "August 2026". */
export function formatMonthYear(dateStr: string): string {
  return parseDateString(dateStr).toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  })
}
