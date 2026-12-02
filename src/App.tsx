import { useEffect, useState, type FormEvent } from 'react'
import {
  createTask,
  loadTasks,
  removeTask,
  renameTask,
  saveTasks,
  toggleTask,
  type Task,
} from './tasks'
import './App.css'

export const EMPTY_TITLE_ERROR = 'Digite um título para a tarefa.'

function App() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks())
  const [title, setTitle] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    saveTasks(tasks)
  }, [tasks])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) {
      setError(EMPTY_TITLE_ERROR)
      return
    }
    setTasks((current) => [...current, createTask(trimmed)])
    setTitle('')
    setError('')
  }

  return (
    <main className="app">
      <h1>ListaJá</h1>

      <form className="task-form" onSubmit={handleSubmit} noValidate>
        <label htmlFor="new-task">Nova tarefa</label>
        <div className="task-form__row">
          <input
            id="new-task"
            type="text"
            value={title}
            onChange={(event) => {
              setTitle(event.target.value)
              if (error) setError('')
            }}
            placeholder="O que você precisa fazer?"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'new-task-error' : undefined}
          />
          <button type="submit">Adicionar</button>
        </div>
        {error && (
          <p id="new-task-error" className="task-form__error" role="alert">
            {error}
          </p>
        )}
      </form>

      {tasks.length === 0 ? (
        <p className="empty">Nenhuma tarefa ainda.</p>
      ) : (
        <ul className="task-list" aria-label="Tarefas">
          {tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onToggle={() => setTasks((current) => toggleTask(current, task.id))}
              onRename={(newTitle) =>
                setTasks((current) => renameTask(current, task.id, newTitle))
              }
              onRemove={() => setTasks((current) => removeTask(current, task.id))}
            />
          ))}
        </ul>
      )}
    </main>
  )
}

type TaskItemProps = {
  task: Task
  onToggle: () => void
  onRename: (title: string) => void
  onRemove: () => void
}

function TaskItem({ task, onToggle, onRename, onRemove }: TaskItemProps) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(task.title)
  const [error, setError] = useState('')
  const errorId = `edit-error-${task.id}`

  function startEditing() {
    setDraft(task.title)
    setError('')
    setEditing(true)
  }

  function cancelEditing() {
    setEditing(false)
    setError('')
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = draft.trim()
    if (!trimmed) {
      setError(EMPTY_TITLE_ERROR)
      return
    }
    onRename(trimmed)
    setEditing(false)
  }

  if (editing) {
    return (
      <li className="task task--editing">
        <form className="task__edit" onSubmit={handleSave} noValidate>
          <input
            type="text"
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value)
              if (error) setError('')
            }}
            onKeyDown={(event) => {
              if (event.key === 'Escape') cancelEditing()
            }}
            aria-label={`Editar título de "${task.title}"`}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            autoFocus
          />
          <button type="submit">Salvar</button>
          <button type="button" className="task__secondary" onClick={cancelEditing}>
            Cancelar
          </button>
          {error && (
            <p id={errorId} className="task__error" role="alert">
              {error}
            </p>
          )}
        </form>
      </li>
    )
  }

  return (
    <li className={task.done ? 'task task--done' : 'task'}>
      <label className="task__check">
        <input
          type="checkbox"
          checked={task.done}
          onChange={onToggle}
          aria-label={`Concluir "${task.title}"`}
        />
        <span className="task__title">{task.title}</span>
      </label>
      <span className="task__status">{task.done ? 'concluída' : 'pendente'}</span>
      <div className="task__actions">
        <button
          type="button"
          className="task__secondary"
          onClick={startEditing}
          aria-label={`Editar "${task.title}"`}
        >
          Editar
        </button>
        <button
          type="button"
          className="task__secondary"
          onClick={onRemove}
          aria-label={`Remover "${task.title}"`}
        >
          Remover
        </button>
      </div>
    </li>
  )
}

export default App
