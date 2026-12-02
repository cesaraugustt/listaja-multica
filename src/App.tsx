import { useEffect, useState, type FormEvent } from 'react'
import { createTask, loadTasks, saveTasks, type Task } from './tasks'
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
            <li key={task.id} className="task">
              <span className="task__title">{task.title}</span>
              <span className="task__status">
                {task.done ? 'concluída' : 'pendente'}
              </span>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}

export default App
