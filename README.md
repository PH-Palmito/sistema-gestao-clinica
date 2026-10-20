# Gestão Clínica — Front-end

## Prontuário

Na tela de Pacientes, **Prontuário** abre `/pacientes/:idPaciente/prontuario`, reutilizando o prontuário criado no cadastro. Exibe identificação, convênio, status e histórico paginado dos atendimentos, com detalhes da consulta em uma gaveta.

Administrador e atendente podem vincular/remover convênio ativo. Somente administrador inativa/reativa o prontuário; inativar exige motivo e é bloqueado pela API se existir consulta em andamento. A recepção consulta somente dados administrativos. Administrador consulta o histórico clínico completo do paciente; colaborador consulta seus próprios registros, conforme as permissões já existentes de atendimento. Dados clínicos não são requisitados pelo front no perfil de atendente.

As rotas usam a API `/api/pacientes/{id}/prontuario` e a lista mínima `/api/prontuarios/convenios`, sem dar à recepção acesso ao CRUD administrativo de convênios. A gestão de prescrição/classificação não faz parte desta entrega; o detalhe mostra esses dados quando já registrados no modelo.

Prévia com dados fictícios: `/preview/pacientes/1/prontuario`, acessível também pelo botão na prévia de pacientes. Funciona apenas em desenvolvimento. Antes da implantação, aplicar a migração `docs/sql/prontuario.sql` do backend.

## Pacientes integrado à agenda e ao atendimento

A rota `/pacientes` oferece cadastro, busca por nome/CPF, filtro de ativos/inativos, consulta dos dados, edição e inativação/reativação. Administradores e atendentes gerenciam; colaboradores apenas consultam. A rota verifica o perfil e as operações da API também validam as permissões.

O módulo usa a API de pacientes do repositório BACK, com GET por ID, PUT, DELETE e PATCH, além da listagem e do cadastro. O endereço `/api/pacientes` e o POST com apenas nome/CPF foram preservados para manter a integração com agenda e atendimento.

O proxy de desenvolvimento encaminha as chamadas ao backend em `http://localhost:8080` com `Origin: http://localhost:4200`, correspondente à configuração padrão de origem permitida da API.

Nascimento, telefone e e-mail são opcionais. Um novo paciente gera um único prontuário. Editar ou inativar preserva os vínculos; pacientes inativos deixam de aparecer para novos agendamentos, e a API rejeita novas reservas para eles. Consultas já agendadas continuam preservadas.

Para conferir a interface sem backend: `npm start`, depois `/preview/pacientes`. Essa prévia usa dados fictícios locais, funciona apenas em desenvolvimento e não altera o banco. A tela real continua protegida em `/pacientes`.

Verificação: `npm run build` e `npm test -- --watch=false`. Há testes de formulário, permissões de rota e integração dos componentes com os contratos HTTP de consulta/inativação/reativação.

Painel administrativo do sistema de gestão clínica, feito em **Angular**. O back-end (Spring Boot) fica em
[TEDUND1BESNOTT1GR4_BACK](https://github.com/DanielTambon/TEDUND1BESNOTT1GR4_BACK).

## Tecnologias

| O quê                                          | Para quê                                                 |
| ---------------------------------------------- | -------------------------------------------------------- |
| [Angular 22](https://angular.dev) + TypeScript | Framework (componentes standalone, signals, sem zone.js) |
| Angular Router                                 | Rotas com lazy loading e guards de autenticação          |
| HttpClient + `httpResource`                    | Chamadas ao back com interceptor que envia o JWT         |
| Signal Forms (`@angular/forms/signals`)        | Formulários e validação (mesmas regras do back)          |
| Tailwind CSS 4                                 | Estilos (tokens de cor em `src/styles.css`)              |
| `animate.enter` / `animate.leave`              | Animações nativas do Angular com CSS                     |
| Ícones Lucide                                  | Desenhos SVG em `src/app/shared/icones.ts`               |

## Como rodar

Pré-requisito: **Node.js 22.22+ ou 24.15+** (`node -v` para conferir).

1. Suba o back-end na porta `8080` (no repositório do back).
2. No front:

```bash
npm install
npm start
```

3. Acesse **http://localhost:4200** e entre com CPF e senha de um usuário cadastrado no banco.

Para gerar a versão de produção: `npm run build` (sai em `dist/`).

## Como o front fala com o back

- Em desenvolvimento, toda chamada a `/api/...` é repassada ao back pelo `proxy.conf.json`
  (porta 8080). Assim não há problema de CORS. Se o back estiver em outra porta, altere o `target` lá.
- Login: `POST /api/auth/login` com `{ cpf, senha }` devolve `{ token }` (JWT).
  O token fica no `localStorage` e vai no header `Authorization: Bearer ...` em todas as chamadas
  (`src/app/core/auth/auth.interceptor.ts`).
- O token **expira em 15 minutos** e não há refresh: o front avisa 1 minuto antes e manda para o login ao vencer.
- `src/app/core/auth/auth.guards.ts` redireciona para `/login` quem não tem token válido.
- Rotas `/api/admin/**` exigem o perfil `ADMINISTRADOR`. Erros chegam como `{ status, mensagem, campos }`.

## Estrutura

```
src/app/
  core/
    api/modelos.ts     tipos de todos os DTOs do back (já inclui setor, convênio e logs)
    api/erros.ts       converte erros HTTP em { status, mensagem, campos }
    auth/              sessão (JWT), guards e interceptor
    formatacao.ts      máscaras de CPF, CNPJ, CEP e datas
    toast.ts           notificações (Toaster)
  shared/              componentes reutilizáveis: campo, gaveta, ícone, toasts, ECG, cabeçalho...
  layout/shell.*       menu lateral e controle da sessão
  paginas/
    login/             tela de login
    painel/            resumo de atividades (GET /api/admin/logs/resumo)
    clinicas/          CRUD completo — USE COMO MODELO
    setores/           a fazer
    convenios/         a fazer
    logs/              a fazer
```

## Divisão de tarefas

**Feito nesta branch (estrutura inicial):** configuração do projeto, tema claro/escuro, integração com o back,
login com JWT, proteção de rotas, layout com menu, painel de resumo e o módulo de Clínicas completo.

**Para Rafael:**

1. **Setores** (`src/app/paginas/setores`): lista + formulário + inativar/reativar, copiando o padrão de Clínicas
   (`clinicas.ts`, `form-clinica.ts`, `clinica-form.ts`, `clinicas-api.ts`).
   O formulário precisa de um select de clínicas ativas (`GET /api/admin/clinicas?ativo=true`).
2. **Convênios** (`src/app/paginas/convenios`): mesmo padrão. Regras: registro ANS com 6 dígitos, CNPJ obrigatório.
3. **Histórico** (`src/app/paginas/logs`): tabela paginada de `GET /api/admin/logs` com filtros
   de período, ação, entidade e CPF (tipos `LogFiltro` e `Pagina<LogAdministrativoResponse>` já existem).
4. **Melhorias**: preencher endereço pelo CEP (ViaCEP) no formulário de clínica, máscaras de CNPJ/telefone
   e testes (`npm test`, já configurado com Vitest).

## Fluxo de Git

- `main`: versão estável. Ninguém faz commit direto nela.
- Cada tarefa em uma branch própria a partir de `feature/estrutura-inicial` (ex.: `feature/setores`),
  depois um Pull Request para a branch de origem. Quando tudo estiver pronto, PR de `feature/estrutura-inicial` para `main`.
