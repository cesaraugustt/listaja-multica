# ListaJá

ListaJá é uma TODO List simples em React, Vite e TypeScript. As tarefas ficam salvas no `localStorage` do navegador. O app em si é pequeno de propósito: o repositório existe para o [exemplo guiado "TODO List com Multica (individual)"](https://paulossjunior.github.io/aula-extensao/curiosidades/orquestracao-e-observabilidade/#exemplo-guiado-todo-list-com-multica-individual) da disciplina, em que dois agentes de IA implementam e revisam o código a partir de issues.

## O que é o Multica

O [Multica](https://github.com/multica-ai/multica) organiza agentes de IA (Claude Code, Codex e outros) como membros de um time. O trabalho fica num quadro de issues, igual ao de um time de pessoas. Cada agente é uma configuração com nome, instruções e modelo, e roda num runtime: a máquina onde a ferramenta de IA está instalada, conectada ao Multica por um daemon local. Atribuir uma issue a um agente, ou mencioná-lo num comentário, dispara um run. A issue guarda o histórico de tudo: status, comentários, transcript de cada run e os PRs ligados a ela.

## Como o projeto foi feito

Criei um workspace no Multica com o prefixo `TODO`, de modo que as issues viraram TODO-1, TODO-2 e TODO-3. Configurei dois agentes no runtime local do Claude Code:

| Agente | Modelo | Papel |
|---|---|---|
| Engineer | `claude-opus-5-5` | Implementa a issue atribuída, abre o PR com o ID da issue no título e move a issue para In Review |
| Reviewer | `claude-sonnet-5-5` | Compara o diff com os critérios de aceitação, roda build, lint e testes e dá o veredito "Changes requested" ou "Ready to merge". Nunca altera código |

O roteiro sugere colocar o Reviewer numa ferramenta diferente da do Engineer. Como o Codex não estava instalado, usei modelos diferentes do Claude para que um modelo revisasse o trabalho do outro.

Cada issue passou pelo mesmo ciclo:

1. A issue é criada e atribuída ao Engineer, que implementa e abre o PR.
2. Um comentário com `@Reviewer` pede a revisão.
3. Com "Ready to merge", um comentário com `@Engineer` pede o merge. A issue vai para Done quando o PR é mergeado.

| Issue | Pedido | PR |
|---|---|---|
| TODO-1 | Criar o projeto com Vite e permitir adicionar e listar tarefas, com persistência | [#1](https://github.com/cesaraugustt/listaja-multica/pull/1) |
| TODO-2 | Concluir, editar e remover tarefas | [#2](https://github.com/cesaraugustt/listaja-multica/pull/2) |
| TODO-3 | Bug: JSON inválido no `localStorage` quebra a aplicação ao abrir | [#3](https://github.com/cesaraugustt/listaja-multica/pull/3) |

Nenhuma das três precisou de rodada de correção. Na TODO-2, o Engineer decidiu sozinho dois comportamentos que a issue não especificava. Por isso, ganhou uma regra nova nas instruções, que ele mesmo gravou com `multica agent update`: perguntar no comentário antes de implementar uma decisão que a issue não cobre.

## Funcionalidades

- Adicionar tarefas. Título vazio ou só com espaços mostra uma mensagem de erro.
- Listar as tarefas com o status (pendente ou concluída).
- Concluir uma tarefa pela caixa de seleção. Desmarcar volta para pendente.
- Editar o título. Enter ou "Salvar" confirma, Esc ou "Cancelar" desiste, e título vazio mostra erro.
- Remover tarefas, sem diálogo de confirmação.
- As tarefas continuam na lista depois de recarregar a página. Se o `localStorage` tiver dados corrompidos, o app abre com a lista vazia e registra o erro no console.

## Como rodar

Você precisa de Node.js e npm.

```bash
npm ci
npm run dev      # servidor de desenvolvimento
npm test         # testes (Vitest + Testing Library)
npm run lint     # oxlint
npm run build    # checagem de tipos + build de produção
```

## Métricas

| Issue | Cycle Time (In Progress até Done) | Achados do Reviewer | Runs de correção | Defeitos achados depois do merge |
|---|---|---|---|---|
| TODO-1 | ~5 min | 2 observações, nenhuma bloqueante | 0 | 2 |
| TODO-2 | ~3 min | 1 observação, nenhuma bloqueante | 0 | 1 |
| TODO-3 | ~3 min | 2 observações, nenhuma bloqueante | 0 | 0 |

Os defeitos achados depois do merge vieram de testes exploratórios no Chromium com Playwright. Nenhum deles viola um critério escrito nas issues, com exceção do terceiro da lista abaixo, que é limítrofe.

## Problemas conhecidos

- Se o `localStorage` estiver cheio ou bloqueado, salvar lança um erro e a tela fica em branco (`saveTasks` em `src/tasks.ts` não trata a exceção). O Reviewer já tinha apontado isso na TODO-1, mas como observação que não bloqueava o merge.
- Aberto por http num IP da rede, como no `npm run dev -- --host` acessado pelo celular, o app quebra ao adicionar uma tarefa. Isso acontece porque `crypto.randomUUID` só existe em contexto seguro (https ou localhost).
- Na edição, Esc só cancela quando o foco está no campo de texto. Com o foco nos botões Salvar ou Cancelar, a tecla não faz nada.
- Duas abas abertas não se sincronizam, e a última a salvar sobrescreve as tarefas da outra.
