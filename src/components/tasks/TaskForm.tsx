import { useState, type FormEvent } from 'react'
import type { TaskInput } from '../../lib/tasks'
import { addDays, formatDate, todayString } from '../../lib/dates'

const DURATION_PRESETS = [7, 14, 21, 30]
const MAX_DURATION = 3650

interface TaskFormProps {
  initialValues?: {
    title: string
    description: string
    start_date: string
    duration: number
  }
  submitLabel: string
  submitting: boolean
  submitError?: string | null
  onSubmit: (input: TaskInput) => void
}

function presetForDuration(duration: number): string {
  return DURATION_PRESETS.includes(duration) ? String(duration) : 'custom'
}

const inputClasses =
  'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/30 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100'

export function TaskForm({
  initialValues,
  submitLabel,
  submitting,
  submitError,
  onSubmit,
}: TaskFormProps) {
  const [title, setTitle] = useState(initialValues?.title ?? '')
  const [description, setDescription] = useState(initialValues?.description ?? '')
  const [startDate, setStartDate] = useState(initialValues?.start_date ?? todayString())
  const [preset, setPreset] = useState(
    initialValues ? presetForDuration(initialValues.duration) : '7',
  )
  const [customDays, setCustomDays] = useState(
    initialValues ? String(initialValues.duration) : '',
  )
  const [validationError, setValidationError] = useState<string | null>(null)

  const duration = preset === 'custom' ? Number(customDays) : Number(preset)
  const endDate =
    startDate && duration > 0 && Number.isInteger(duration)
      ? addDays(startDate, duration - 1)
      : null

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setValidationError(null)

    if (!title.trim()) {
      setValidationError('Please enter a task name.')
      return
    }
    if (!startDate) {
      setValidationError('Please choose a start date.')
      return
    }
    if (
      preset === 'custom' &&
      (!customDays || !Number.isInteger(duration) || duration < 1 || duration > MAX_DURATION)
    ) {
      setValidationError(`Custom duration must be a whole number between 1 and ${MAX_DURATION} days.`)
      return
    }

    onSubmit({
      title: title.trim(),
      description: description.trim(),
      start_date: startDate,
      duration,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div>
        <label htmlFor="title" className="mb-1 block text-sm font-medium">
          Task name
        </label>
        <input
          id="title"
          type="text"
          value={title}
          maxLength={100}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Push-ups"
          className={inputClasses}
        />
      </div>

      <div>
        <label htmlFor="description" className="mb-1 block text-sm font-medium">
          Description <span className="font-normal text-gray-400 dark:text-gray-500">(optional)</span>
        </label>
        <textarea
          id="description"
          value={description}
          rows={2}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="e.g. 3 sets of 15 every morning"
          className={inputClasses}
        />
      </div>

      <div>
        <label htmlFor="startDate" className="mb-1 block text-sm font-medium">
          Start date
        </label>
        <input
          id="startDate"
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          className={inputClasses}
        />
      </div>

      <div>
        <span className="mb-1 block text-sm font-medium">Duration</span>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {DURATION_PRESETS.map((days) => (
            <label
              key={days}
              className={`cursor-pointer rounded-lg border px-3 py-2 text-center text-sm font-medium transition ${
                preset === String(days)
                  ? 'border-orange-500 bg-orange-50 text-orange-700 dark:bg-orange-500/15 dark:text-orange-400'
                  : 'border-gray-300 text-gray-600 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-800'
              }`}
            >
              <input
                type="radio"
                name="duration"
                value={days}
                checked={preset === String(days)}
                onChange={() => setPreset(String(days))}
                className="sr-only"
              />
              {days} days
            </label>
          ))}
          <label
            className={`cursor-pointer rounded-lg border px-3 py-2 text-center text-sm font-medium transition ${
              preset === 'custom'
                ? 'border-orange-500 bg-orange-50 text-orange-700 dark:bg-orange-500/15 dark:text-orange-400'
                : 'border-gray-300 text-gray-600 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-800'
            }`}
          >
            <input
              type="radio"
              name="duration"
              value="custom"
              checked={preset === 'custom'}
              onChange={() => setPreset('custom')}
              className="sr-only"
            />
            Custom
          </label>
        </div>

        {preset === 'custom' && (
          <div className="mt-3">
            <label htmlFor="customDays" className="mb-1 block text-sm font-medium">
              Number of days
            </label>
            <input
              id="customDays"
              type="number"
              min={1}
              max={MAX_DURATION}
              value={customDays}
              onChange={(e) => setCustomDays(e.target.value)}
              placeholder="e.g. 45"
              className={inputClasses}
            />
          </div>
        )}
      </div>

      {endDate && (
        <p className="rounded-lg bg-gray-100 px-3 py-2 text-sm text-gray-600 dark:bg-gray-800 dark:text-gray-400">
          Period: <span className="font-medium">{formatDate(startDate)}</span> →{' '}
          <span className="font-medium">{formatDate(endDate)}</span> (
          {duration} days)
        </p>
      )}

      {(validationError || submitError) && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">
          {validationError ?? submitError}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? 'Saving…' : submitLabel}
      </button>
    </form>
  )
}
