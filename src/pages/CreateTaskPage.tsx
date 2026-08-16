import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { TaskForm } from '../components/tasks/TaskForm'
import { createTask, type TaskInput } from '../lib/tasks'

export function CreateTaskPage() {
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(input: TaskInput) {
    setSubmitting(true)
    setError(null)
    try {
      await createTask(input)
      navigate('/dashboard')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create the task.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <h1 className="mb-5 text-xl font-bold">New task</h1>
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <TaskForm
          submitLabel="Create task"
          submitting={submitting}
          submitError={error}
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  )
}
