import { useCallback, useEffect, useState } from 'react'
import type { TaskWithCompletions } from '../lib/types'
import { fetchTask, fetchTasks } from '../lib/tasks'

function errorMessage(e: unknown, fallback: string): string {
  return e instanceof Error ? e.message : fallback
}

/**
 * Loads all of the user's tasks (with their completions) and exposes a
 * refresh() to re-fetch after mutations.
 */
export function useTasks() {
  const [tasks, setTasks] = useState<TaskWithCompletions[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    try {
      const data = await fetchTasks()
      setTasks(data)
      setError(null)
    } catch (e) {
      setError(errorMessage(e, 'Failed to load tasks.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  return { tasks, loading, error, refresh }
}

/** Loads a single task with its completions (for the details page). */
export function useTask(taskId: string | undefined) {
  const [task, setTask] = useState<TaskWithCompletions | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [notFound, setNotFound] = useState(false)

  const refresh = useCallback(async () => {
    if (!taskId) return
    try {
      const data = await fetchTask(taskId)
      if (!data) {
        setNotFound(true)
      } else {
        setTask(data)
        setNotFound(false)
      }
      setError(null)
    } catch (e) {
      setError(errorMessage(e, 'Failed to load task.'))
    } finally {
      setLoading(false)
    }
  }, [taskId])

  useEffect(() => {
    refresh()
  }, [refresh])

  return { task, loading, error, notFound, refresh }
}
