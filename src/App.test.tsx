import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App, { EMPTY_TITLE_ERROR } from './App'
import { STORAGE_KEY } from './tasks'

function getInput() {
  return screen.getByLabelText('Nova tarefa')
}

describe('ListaJá — adicionar e listar tarefas', () => {
  it('adicionar tarefa válida: mostra a tarefa como pendente', async () => {
    const user = userEvent.setup()
    render(<App />)

    // Dado que a lista está vazia
    expect(screen.queryByRole('list', { name: 'Tarefas' })).not.toBeInTheDocument()

    // Quando eu digito "Estudar Multica" e confirmo
    await user.type(getInput(), 'Estudar Multica{Enter}')

    // Então a lista mostra "Estudar Multica" como pendente
    const items = within(screen.getByRole('list', { name: 'Tarefas' })).getAllByRole('listitem')
    expect(items).toHaveLength(1)
    expect(items[0]).toHaveTextContent('Estudar Multica')
    expect(items[0]).toHaveTextContent('pendente')
    expect(getInput()).toHaveValue('')
  })

  it('adicionar tarefa válida: também funciona pelo botão Adicionar', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(getInput(), 'Estudar Multica')
    await user.click(screen.getByRole('button', { name: 'Adicionar' }))

    expect(screen.getByRole('listitem')).toHaveTextContent('Estudar Multica')
  })

  it.each([
    ['vazio', ''],
    ['só com espaços', '   '],
  ])('recusar título %s: não cria tarefa e mostra erro', async (_caso, texto) => {
    const user = userEvent.setup()
    render(<App />)

    // Dado que o campo está vazio
    if (texto) await user.type(getInput(), texto)

    // Quando eu confirmo
    await user.click(screen.getByRole('button', { name: 'Adicionar' }))

    // Então nenhuma tarefa é criada e aparece uma mensagem de erro
    expect(screen.queryAllByRole('listitem')).toHaveLength(0)
    expect(screen.getByRole('alert')).toHaveTextContent(EMPTY_TITLE_ERROR)
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')).toEqual([])
  })

  it('a mensagem de erro some ao adicionar uma tarefa válida', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Adicionar' }))
    expect(screen.getByRole('alert')).toBeInTheDocument()

    await user.type(getInput(), 'Estudar Multica{Enter}')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('manter as tarefas ao recarregar', async () => {
    const user = userEvent.setup()
    const first = render(<App />)

    // Dado que existe a tarefa "Estudar Multica"
    await user.type(getInput(), 'Estudar Multica{Enter}')

    // Quando eu recarrego a página (desmonta e monta o app de novo)
    first.unmount()
    render(<App />)

    // Então a tarefa continua na lista
    const item = screen.getByRole('listitem')
    expect(item).toHaveTextContent('Estudar Multica')
    expect(item).toHaveTextContent('pendente')
  })

  it('ignora dados corrompidos no armazenamento', () => {
    localStorage.setItem(STORAGE_KEY, '{não é json')
    render(<App />)

    expect(screen.getByText('Nenhuma tarefa ainda.')).toBeInTheDocument()
  })
})
