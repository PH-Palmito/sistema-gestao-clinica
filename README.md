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

Usuários de teste do banco compartilhado:

| Perfil | CPF | Senha |
| --- | --- | --- |
| Administrador | 11111111111 | Admin@123 |
| Atendente | 22222222222 | Atende@123 |
| Profissional de saúde (médico, CRM; atende seg 8–12 e qua 13–17) | 33333333333 | Colab@1234 |
| Profissional de saúde (enfermeira, COREN) | 44444444444 | Enferm@123 |

Para gerar a versão de produção: `npm run build` (sai em `dist/`). Testes: `npm test -- --watch=false`.

## Como o front fala com o back

- Em desenvolvimento, toda chamada a `/api/...` é repassada ao back pelo `proxy.conf.json` (porta 8080),
  com `Origin: http://localhost:4200`. Sem essa origem o back responde 403 "Origem nao autorizada".
- Login: `POST /api/auth/login` com `{ cpf, senha }` devolve `{ token }` (JWT). Em seguida o front chama
  `GET /api/usuarios/me` para obter nome, perfis e dados de conselho (`core/auth/sessao.ts`).
- O token vai no header `Authorization: Bearer ...` em todas as chamadas (`core/auth/auth.interceptor.ts`).
- **401** (token vencido ou inválido): limpa a sessão e volta para o login.
  **403** (sem permissão): mostra "Acesso negado" e **não** desloga.
  **400**: as mensagens de `campos` aparecem embaixo de cada campo do formulário.
- O token **expira em 15 minutos** e não há refresh: o front avisa 1 minuto antes e manda para o login ao vencer.

## Perfis e permissões

Perfis do back: `ADMINISTRADOR`, `ATENDENTE` e `COLABORADOR` (profissional de saúde). Um usuário pode ter **vários**.
As regras ficam num lugar só: [`src/app/core/auth/permissoes.ts`](src/app/core/auth/permissoes.ts).

| Tela | Quem acessa |
| --- | --- |
| Painel, Clínicas, Setores, Convênios, Histórico, Usuários | ADMINISTRADOR |
| Agendamentos | todos (colaborador vê só a própria agenda; só admin e atendente criam e cancelam) |
| Atendimentos | ADMINISTRADOR, COLABORADOR |
| Pacientes e Prontuário | todos (conteúdo clínico do prontuário só admin e colaborador) |
| Orientações de enfermagem | ADMINISTRADOR, COLABORADOR (registrar: só colaborador COREN) |
| Meus dados | todos |
| Minha escala | COLABORADOR |

- `TELAS` (rotas) e `ACOES` (botões dentro das telas) usam os mesmos perfis do back.
  As rotas usam `perfisGuard(...TELAS.x)` e o menu esconde o que o perfil não pode abrir.
- Tela inicial: administrador vai ao Painel; atendente e colaborador vão à Agenda.
- Para uma tela nova (ex.: prescrição): cadastre em `TELAS`, crie a rota com `canActivate: [perfisGuard(...TELAS.nova)]`
  e adicione o item em `MENU` (`layout/shell.ts`).
- Esconder tela ou botão é só usabilidade: quem bloqueia de verdade é o back (403). Por isso todas as telas tratam o 403.

## Módulos novos

- **Usuários** (`/usuarios`, admin): lista com filtros (status, perfil, clínica, busca), cadastro e edição com vários
  perfis, dados de conselho obrigatórios para profissional de saúde (o perfil COLABORADOR não muda depois do cadastro),
  redefinição de senha e inativação/reativação.
- **Escala de trabalho**: na lista de usuários, o ícone de calendário abre a escala do profissional: carga horária,
  horas escaladas x carga e horários por dia com o turno. Erros do back (sobreposição, ultrapassar a carga) aparecem na tela.
  O próprio profissional consulta em **Minha escala**.
- **Agenda**: o seletor mostra especialidade e conselho; ao escolher profissional e dia, aparecem os horários da escala,
  os horários livres (clique para escolher) e os ocupados. Se o profissional não atende no dia, o agendamento fica bloqueado.
  Sem escala cadastrada, qualquer horário é aceito.
- **Orientações de enfermagem**: seção no prontuário (e tela própria com todas), mais recentes primeiro, com filtro por tipo
  e quem registrou. Em Atendimentos, o botão "Orientações" abre o prontuário filtrado por aquele atendimento.
- **Histórico** (`/logs`, admin): tabela paginada do log administrativo com filtros de período, ação, área e CPF.
- **Meus dados**: dados do usuário logado e troca de senha (qualquer perfil).

## Estrutura

```
src/app/
  core/
    api/modelos.ts     tipos de todos os DTOs do back
    api/erros.ts       converte erros HTTP em { status, mensagem, campos } (403 vira "acesso negado")
    api/usuarios-api.ts usuários, senha, escala e carga horária
    auth/              sessão (JWT + /api/usuarios/me), permissões, guards e interceptor
    formatacao.ts      máscaras e rótulos (perfis, dias, turnos, ações e entidades do log)
  shared/              componentes reutilizáveis: campo, campo-selecao, gaveta, escala-semana, ícone, toasts...
  layout/shell.*       menu lateral (filtrado por perfil) e controle da sessão
  paginas/
    login/ painel/ clinicas/ setores/ convenios/ pacientes/ prontuario/ agendamentos/ atendimentos/
    usuarios/          gestão de usuários e escala do colaborador
    orientacoes/       orientações de enfermagem
    logs/              histórico administrativo
    meus-dados/ minha-escala/
```

## Pendências conhecidas

- **Inativação de clínica com motivo e nome fantasia**: a tela já está pronta, mas depende da branch
  `feature/seguranca-medicacao-relatorios` do back. Até ela entrar na main do back, a inativação usa o `DELETE` antigo
  (sem guardar o motivo) — ver `paginas/clinicas/clinicas-api.ts`.
- O atendimento devolvido pelo back não traz `idPaciente`; o atalho para as orientações descobre o paciente pelo agendamento.
- Melhorias: preencher endereço pelo CEP (ViaCEP), máscaras de CNPJ/telefone.

## Fluxo de Git

- `main`: versão estável. Ninguém faz commit direto nela.
- Cada tarefa em uma branch própria a partir da `main` (ex.: `feature/prescricao`) e depois um Pull Request para a `main`.
