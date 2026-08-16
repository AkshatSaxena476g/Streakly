import type { TaskWithCompletions } from '../../lib/types'
import { buildCompletionSet, getDayStatus, type DayStatus } from '../../lib/streak'
import { todayString } from '../../lib/dates'

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

function nextMonthKey(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number)
  return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`
}

function cellClasses(status: DayStatus, isToday: boolean): string {
  const base = 'flex aspect-square items-center justify-center rounded-md text-sm'
  const todayRing = isToday ? ' ring-2 ring-orange-500 ring-offset-1' : ''
  switch (status) {
    case 'completed':
      return `${base} bg-green-500 font-semibold text-white${todayRing}`
    case 'missed':
      return `${base} bg-red-100 font-medium text-red-600${todayRing}`
    case 'pending':
      return `${base} border-2 border-orange-400 bg-white font-semibold text-orange-600${todayRing}`
    case 'future':
      return `${base} bg-gray-100 text-gray-400${todayRing}`
  }
}

const LEGEND: { label: string; classes: string }[] = [
  { label: 'Completed', classes: 'bg-green-500' },
  { label: 'Missed', classes: 'bg-red-100' },
  { label: 'Pending', classes: 'border-2 border-orange-400 bg-white' },
  { label: 'Future', classes: 'bg-gray-100' },
]

interface TaskCalendarProps {
  task: TaskWithCompletions
  today?: string
}

/** Calendar-like grid of the task period, one month block per month. */
export function TaskCalendar({ task, today }: TaskCalendarProps) {
  const todayStr = today ?? todayString()
  const completedDates = buildCompletionSet(task.completions)

  // Build the list of months covered by the period.
  const months: string[] = []
  let month = task.start_date.slice(0, 7)
  const endMonth = task.end_date.slice(0, 7)
  while (month <= endMonth) {
    months.push(month)
    month = nextMonthKey(month)
  }

  return (
    <div className="space-y-5">
      {months.map((monthKey) => {
        const [y, m] = monthKey.split('-').map(Number)
        const firstWeekday = new Date(y, m - 1, 1).getDay()
        const daysInMonth = new Date(y, m, 0).getDate()
        const monthLabel = new Date(y, m - 1, 1).toLocaleDateString(undefined, {
          month: 'long',
          year: 'numeric',
        })

        const cells: (string | null)[] = [
          ...Array.from({ length: firstWeekday }, () => null),
          ...Array.from({ length: daysInMonth }, (_, i) =>
            `${monthKey}-${String(i + 1).padStart(2, '0')}`,
          ),
        ]

        return (
          <div key={monthKey}>
            <h3 className="mb-2 text-sm font-semibold text-gray-700">{monthLabel}</h3>
            <div className="grid grid-cols-7 gap-1.5">
              {WEEKDAYS.map((d, i) => (
                <div key={i} className="pb-1 text-center text-xs text-gray-400">
                  {d}
                </div>
              ))}
              {cells.map((date, i) => {
                if (!date) return <div key={`blank-${i}`} />
                const inPeriod = date >= task.start_date && date <= task.end_date
                const status = inPeriod
                  ? getDayStatus(date, completedDates, todayStr)
                  : 'future'
                const isToday = date === todayStr
                return (
                  <div key={date} className={cellClasses(status, isToday)} title={date}>
                    {Number(date.slice(8))}
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}

      <div className="flex flex-wrap gap-4 border-t border-gray-100 pt-3 text-xs text-gray-500">
        {LEGEND.map((item) => (
          <span key={item.label} className="flex items-center gap-1.5">
            <span className={`inline-block h-3 w-3 rounded ${item.classes}`} />
            {item.label}
          </span>
        ))}
      </div>
    </div>
  )
}
