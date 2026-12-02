export type Task = {
  id: string
  title: string
  done: boolean
}

export const STORAGE_KEY = 'listaja:tasks'

export function loadTasks(storage: Storage = localStorage): Task[] {
  try {
    const raw = storage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as Task[]) : []
  } catch {
    return []
  }
}

export function saveTasks(tasks: Task[], storage: Storage = localStorage): void {
  storage.setItem(STORAGE_KEY, JSON.stringify(tasks))
}

export function createTask(title: string): Task {
  return { id: crypto.randomUUID(), title, done: false }
}

export function toggleTask(tasks: Task[], id: string): Task[] {
  return tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task))
}

export function renameTask(tasks: Task[], id: string, title: string): Task[] {
  return tasks.map((task) => (task.id === id ? { ...task, title } : task))
}

export function removeTask(tasks: Task[], id: string): Task[] {
  return tasks.filter((task) => task.id !== id)
}
