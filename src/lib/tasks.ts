// Data access layer — every Supabase query for tasks and completions lives
// here so the UI never talks to the database directly. RLS guarantees each
// query only ever touches the signed-in user's own rows.

import { supabase } from './supabase'
import type { Task, TaskCompletion, TaskWithCompletions } from './types'
import { addDays } from './dates'

export interface TaskInput {
  title: string
  description?: string
  start_date: string
  duration: number
}

/** end_date = start_date + duration - 1 (the period includes the start day). */
function endDateFor(startDate: string, duration: number): string {
  return addDays(startDate, duration - 1)
}

export async function fetchTasks(): Promise<TaskWithCompletions[]> {
  const { data, error } = await supabase
    .from('tasks')
    .select('*, completions:task_completions(*)')
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data ?? []) as TaskWithCompletions[]
}

export async function fetchTask(id: string): Promise<TaskWithCompletions | null> {
  const { data, error } = await supabase
    .from('tasks')
    .select('*, completions:task_completions(*)')
    .eq('id', id)
    .maybeSingle()

  if (error) throw error
  return (data as TaskWithCompletions | null) ?? null
}

export async function createTask(input: TaskInput): Promise<Task> {
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated.')

  const { data, error } = await supabase
    .from('tasks')
    .insert({
      // Sent explicitly so creation also works on databases whose schema
      // predates the `default auth.uid()` column default; RLS's WITH CHECK
      // still guarantees it must equal the signed-in user's id.
      user_id: user.id,
      title: input.title.trim(),
      description: (input.description ?? '').trim(),
      start_date: input.start_date,
      end_date: endDateFor(input.start_date, input.duration),
      duration: input.duration,
    })
    .select()
    .single()

  if (error) throw error
  return data as Task
}

export async function updateTask(id: string, input: TaskInput): Promise<Task> {
  const { data, error } = await supabase
    .from('tasks')
    .update({
      title: input.title.trim(),
      description: (input.description ?? '').trim(),
      start_date: input.start_date,
      end_date: endDateFor(input.start_date, input.duration),
      duration: input.duration,
    })
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data as Task
}

/**
 * Deletes a task AND its completion history (cascade in the schema).
 * Callers must confirm with the user first — this cannot be undone.
 */
export async function deleteTask(id: string): Promise<void> {
  const { error } = await supabase.from('tasks').delete().eq('id', id)
  if (error) throw error
}

/**
 * Marks a single day completed (inserts a completion row) or un-completes
 * it (deletes the row). Uncompleted days are simply absent rows.
 */
export async function setDayCompleted(
  taskId: string,
  date: string,
  completed: boolean,
): Promise<void> {
  if (completed) {
    const { error } = await supabase.from('task_completions').insert({
      task_id: taskId,
      date,
      completed_at: new Date().toISOString(),
    })
    if (error) throw error
  } else {
    const { error } = await supabase
      .from('task_completions')
      .delete()
      .eq('task_id', taskId)
      .eq('date', date)
    if (error) throw error
  }
}

/** All completions for one task — used to rebuild stats after a toggle. */
export async function fetchCompletions(taskId: string): Promise<TaskCompletion[]> {
  const { data, error } = await supabase
    .from('task_completions')
    .select('*')
    .eq('task_id', taskId)

  if (error) throw error
  return (data ?? []) as TaskCompletion[]
}
