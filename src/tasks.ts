export type Task = {
  id: string
  title: string
  done: boolean
}

export const STORAGE_KEY = 'listaja:tasks'

function isTask(value: unknown): value is Task {
  if (typeof value !== 'object' || value === null) return false
  const task = value as Record<string, unknown>
  return (
    typeof task.id === 'string' &&
    typeof task.title === 'string' &&
    typeof task.done === 'boolean'
  )
}

export function loadTasks(storage: Storage = localStorage): Task[] {
  try {
    const raw = storage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed) || !parsed.every(isTask)) {
      throw new TypeError('as tarefas salvas não estão no formato esperado')
    }
    return parsed
  } catch (error) {
    console.error('ListaJá: não foi possível carregar as tarefas salvas; abrindo com a lista vazia.', error)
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
