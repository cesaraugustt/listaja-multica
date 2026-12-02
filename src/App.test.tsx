import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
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

})

function seedTasks(...titles: string[]) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(titles.map((title, i) => ({ id: `t${i}`, title, done: false }))),
  )
}

function storedTasks() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as Array<{
    title: string
    done: boolean
  }>
}

describe('ListaJá — concluir, editar e remover tarefas', () => {
  it('concluir tarefa: mostra a tarefa como concluída', async () => {
    const user = userEvent.setup()

    // Dado que existe a tarefa "Estudar Multica" pendente
    seedTasks('Estudar Multica')
    render(<App />)
    expect(screen.getByRole('listitem')).toHaveTextContent('pendente')

    // Quando eu marco a tarefa como concluída
    await user.click(screen.getByRole('checkbox', { name: 'Concluir "Estudar Multica"' }))

    // Então a lista mostra "Estudar Multica" como concluída
    const item = screen.getByRole('listitem')
    expect(item).toHaveTextContent('Estudar Multica')
    expect(item).toHaveTextContent('concluída')
    expect(screen.getByRole('checkbox', { name: 'Concluir "Estudar Multica"' })).toBeChecked()
    expect(storedTasks()).toEqual([expect.objectContaining({ done: true })])
  })

  it('concluir tarefa: desmarcar volta a tarefa para pendente', async () => {
    const user = userEvent.setup()
    seedTasks('Estudar Multica')
    render(<App />)

    const checkbox = screen.getByRole('checkbox', { name: 'Concluir "Estudar Multica"' })
    await user.click(checkbox)
    await user.click(checkbox)

    expect(screen.getByRole('listitem')).toHaveTextContent('pendente')
    expect(storedTasks()).toEqual([expect.objectContaining({ done: false })])
  })

  it('editar tarefa: mostra o novo título no lugar do antigo', async () => {
    const user = userEvent.setup()

    // Dado que existe a tarefa "Estudar Multica"
    seedTasks('Estudar Multica')
    render(<App />)

    // Quando eu edito o título para "Estudar Multica CLI" e confirmo
    await user.click(screen.getByRole('button', { name: 'Editar "Estudar Multica"' }))
    const input = screen.getByRole('textbox', { name: 'Editar título de "Estudar Multica"' })
    expect(input).toHaveValue('Estudar Multica')
    await user.clear(input)
    await user.type(input, 'Estudar Multica CLI{Enter}')

    // Então a lista mostra "Estudar Multica CLI" no lugar de "Estudar Multica"
    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(1)
    expect(items[0]).toHaveTextContent('Estudar Multica CLI')
    expect(items[0]).toHaveTextContent('pendente')
    expect(storedTasks()).toEqual([expect.objectContaining({ title: 'Estudar Multica CLI' })])
  })

  it('editar tarefa: também salva pelo botão Salvar', async () => {
    const user = userEvent.setup()
    seedTasks('Estudar Multica')
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Editar "Estudar Multica"' }))
    const input = screen.getByRole('textbox', { name: 'Editar título de "Estudar Multica"' })
    await user.clear(input)
    await user.type(input, 'Revisar PR')
    await user.click(screen.getByRole('button', { name: 'Salvar' }))

    expect(screen.getByRole('listitem')).toHaveTextContent('Revisar PR')
  })

  it('editar tarefa: título vazio mostra erro e mantém o título original', async () => {
    const user = userEvent.setup()
    seedTasks('Estudar Multica')
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Editar "Estudar Multica"' }))
    const input = screen.getByRole('textbox', { name: 'Editar título de "Estudar Multica"' })
    await user.clear(input)
    await user.type(input, '   {Enter}')

    expect(screen.getByRole('alert')).toHaveTextContent(EMPTY_TITLE_ERROR)
    expect(storedTasks()).toEqual([expect.objectContaining({ title: 'Estudar Multica' })])

    await user.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(screen.getByRole('listitem')).toHaveTextContent('Estudar Multica')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('editar tarefa: Esc cancela a edição sem alterar o título', async () => {
    const user = userEvent.setup()
    seedTasks('Estudar Multica')
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Editar "Estudar Multica"' }))
    const input = screen.getByRole('textbox', { name: 'Editar título de "Estudar Multica"' })
    await user.type(input, ' rascunho{Escape}')

    expect(screen.queryByRole('textbox', { name: /Editar título/ })).not.toBeInTheDocument()
    expect(screen.getByRole('listitem')).toHaveTextContent('Estudar Multica')
    expect(screen.getByRole('listitem')).not.toHaveTextContent('rascunho')
  })

  it('remover tarefa: a lista mostra apenas as outras tarefas', async () => {
    const user = userEvent.setup()

    // Dado que existem as tarefas "Estudar Multica" e "Revisar PR"
    seedTasks('Estudar Multica', 'Revisar PR')
    render(<App />)

    // Quando eu removo a tarefa "Estudar Multica"
    await user.click(screen.getByRole('button', { name: 'Remover "Estudar Multica"' }))

    // Então a lista mostra apenas "Revisar PR"
    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(1)
    expect(items[0]).toHaveTextContent('Revisar PR')
    expect(storedTasks()).toEqual([expect.objectContaining({ title: 'Revisar PR' })])
  })

  it('remover a última tarefa mostra a lista vazia', async () => {
    const user = userEvent.setup()
    seedTasks('Estudar Multica')
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Remover "Estudar Multica"' }))

    expect(screen.getByText('Nenhuma tarefa ainda.')).toBeInTheDocument()
    expect(storedTasks()).toEqual([])
  })

  it('manter conclusão, edição e remoção ao recarregar', async () => {
    const user = userEvent.setup()
    seedTasks('Estudar Multica', 'Revisar PR', 'Apagar')
    const first = render(<App />)

    await user.click(screen.getByRole('checkbox', { name: 'Concluir "Estudar Multica"' }))
    await user.click(screen.getByRole('button', { name: 'Editar "Revisar PR"' }))
    await user.type(
      screen.getByRole('textbox', { name: 'Editar título de "Revisar PR"' }),
      ' #2{Enter}',
    )
    await user.click(screen.getByRole('button', { name: 'Remover "Apagar"' }))

    first.unmount()
    render(<App />)

    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent('Estudar Multica')
    expect(items[0]).toHaveTextContent('concluída')
    expect(items[1]).toHaveTextContent('Revisar PR #2')
    expect(items[1]).toHaveTextContent('pendente')
  })
})

describe('ListaJá — dados inválidos no armazenamento', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it.each([
    ['JSON malformado', '{não é json'],
    ['JSON que não é lista', '{"id":"t0","title":"Estudar Multica","done":false}'],
    ['lista com item nulo', '[null]'],
    ['lista com item fora do formato', '[{"id":"t0","title":42,"done":"sim"}]'],
    ['lista com item válido e item inválido', '[{"id":"t0","title":"Estudar Multica","done":false},1]'],
  ])('%s: abre com a lista vazia e registra o erro no console', (_caso, raw) => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})

    // Dado que o localStorage tem um JSON inválido
    localStorage.setItem(STORAGE_KEY, raw)

    // Quando eu abro a aplicação
    render(<App />)

    // Então ela abre com a lista vazia
    expect(screen.getByText('Nenhuma tarefa ainda.')).toBeInTheDocument()
    expect(screen.queryAllByRole('listitem')).toHaveLength(0)

    // E o erro é registrado no console
    expect(consoleError).toHaveBeenCalledWith(
      expect.stringContaining('ListaJá'),
      expect.anything(),
    )
  })

  it('continua funcionando depois de abrir com dados inválidos', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup()
    localStorage.setItem(STORAGE_KEY, '[null]')
    render(<App />)

    await user.type(getInput(), 'Estudar Multica{Enter}')

    expect(screen.getByRole('listitem')).toHaveTextContent('Estudar Multica')
    expect(storedTasks()).toEqual([expect.objectContaining({ title: 'Estudar Multica' })])
  })

  it('armazenamento vazio não registra erro', () => {
    const consoleError = vi.spyOn(console, 'error')
    render(<App />)

    expect(screen.getByText('Nenhuma tarefa ainda.')).toBeInTheDocument()
    expect(consoleError).not.toHaveBeenCalled()
  })
})
