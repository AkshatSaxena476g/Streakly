import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { TaskForm } from '../components/tasks/TaskForm'
import { Loader } from '../components/ui/Loader'
import { updateTask, type TaskInput } from '../lib/tasks'
import { useTask } from '../hooks/useTasks'

export function EditTaskPage() {
  const { taskId } = useParams<{ taskId: string }>()
  const navigate = useNavigate()
  const { task, loading, notFound } = useTask(taskId)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(input: TaskInput) {
    if (!taskId) return
    setSubmitting(true)
    setError(null)
    try {
      await updateTask(taskId, input)
      navigate(`/tasks/${taskId}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update the task.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <Loader />
  if (notFound || !task) {
    return (
      <div className="rounded-2xl border border-dashed border-gray-300 bg-white py-16 text-center dark:border-gray-800 dark:bg-gray-900">
        <p className="text-sm text-gray-500 dark:text-gray-400">This task does not exist.</p>
        <Link to="/tasks" className="mt-2 inline-block text-sm font-medium text-orange-600 hover:underline dark:text-orange-400">
          Back to tasks
        </Link>
      </div>
    )
  }

  return (
    <div>
      <h1 className="mb-5 text-xl font-bold">Edit task</h1>
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <TaskForm
          initialValues={{
            title: task.title,
            description: task.description,
            start_date: task.start_date,
            duration: task.duration,
          }}
          submitLabel="Save changes"
          submitting={submitting}
          submitError={error}
          onSubmit={handleSubmit}
        />
      </div>
      <p className="mt-3 text-xs text-gray-400 dark:text-gray-500">
        Editing the name or dates does not affect your completion history.
      </p>
    </div>
  )
}
