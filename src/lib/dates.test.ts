import { describe, expect, it } from 'vitest'
import { addDays, daysBetween, formatDate, parseDateString, toDateString } from './dates'

describe('toDateString / parseDateString', () => {
  it('round-trips a local date', () => {
    const d = new Date(2026, 7, 16) // Aug 16, 2026, local midnight
    expect(toDateString(d)).toBe('2026-08-16')
    expect(parseDateString('2026-08-16').getMonth()).toBe(7)
  })

  it('zero-pads month and day', () => {
    expect(toDateString(new Date(2026, 0, 5))).toBe('2026-01-05')
  })
})

describe('addDays', () => {
  it('adds days across month and year boundaries', () => {
    expect(addDays('2026-08-16', 6)).toBe('2026-08-22')
    expect(addDays('2026-08-30', 5)).toBe('2026-09-04')
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02')
  })

  it('handles negative days', () => {
    expect(addDays('2026-08-16', -1)).toBe('2026-08-15')
  })
})

describe('daysBetween', () => {
  it('counts inclusive spans correctly', () => {
    expect(daysBetween('2026-08-16', '2026-08-16')).toBe(0)
    expect(daysBetween('2026-08-16', '2026-08-22')).toBe(6)
    expect(daysBetween('2026-01-01', '2026-12-31')).toBe(364)
  })

  it('is not thrown off by daylight saving (23/25h days)', () => {
    // DST "spring forward" happens mid-March in many zones.
    expect(daysBetween('2026-03-01', '2026-04-01')).toBe(31)
  })
})

describe('formatDate', () => {
  it('formats a readable date', () => {
    expect(formatDate('2026-08-16')).toContain('2026')
  })
})
