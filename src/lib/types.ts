// Shared domain types — mirror the schema in supabase/schema.sql.

export interface Profile {
  id: string
  display_name: string | null
  created_at: string
}

export interface Task {
  id: string
  user_id: string
  title: string
  description: string
  // All dates are YYYY-MM-DD strings in the user's LOCAL timezone.
  start_date: string
  end_date: string
  /** Total number of scheduled days (start_date .. end_date, inclusive). */
  duration: number
  created_at: string
  updated_at: string
}

export interface TaskCompletion {
  id: string
  task_id: string
  /** YYYY-MM-DD in the user's local timezone. */
  date: string
  completed: boolean
  completed_at: string | null
  created_at: string
}

/** A task with its completion records already loaded, as the UI consumes it. */
export interface TaskWithCompletions extends Task {
  completions: TaskCompletion[]
}
