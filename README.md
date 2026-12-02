# ListaJá

TODO List em React + Vite + TypeScript.

## Funcionalidades

- Adicionar tarefas (título obrigatório; título vazio ou só com espaços mostra erro).
- Listar tarefas com o status (pendente ou concluída).
- Concluir tarefas pela caixa de seleção (desmarcar volta para pendente).
- Editar o título de uma tarefa (Enter ou "Salvar" confirma, Esc ou "Cancelar" desiste; título vazio mostra erro).
- Remover tarefas.
- As tarefas ficam salvas no `localStorage` do navegador e continuam na lista após recarregar a página.

## Scripts

```bash
npm install
npm run dev      # servidor de desenvolvimento
npm test         # testes (Vitest + Testing Library)
npm run build    # checagem de tipos + build de produção
npm run lint     # oxlint
```
