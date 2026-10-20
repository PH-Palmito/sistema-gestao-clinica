# Gestão Clínica — Front-end

Sistema de gestão clínica feito em **Angular**. O back-end (Spring Boot) fica em
[TEDUND1BESNOTT1GR4_BACK](https://github.com/DanielTambon/TEDUND1BESNOTT1GR4_BACK).

## Tecnologias

| O quê                                          | Para quê                                                 |
| ---------------------------------------------- | -------------------------------------------------------- |
| [Angular 22](https://angular.dev) + TypeScript | Framework (componentes standalone, signals, sem zone.js) |
| Angular Router                                 | Rotas com lazy loading e guards por perfil               |
| HttpClient + `httpResource`                    | Chamadas ao back com interceptor que envia o JWT         |
| Signal Forms (`@angular/forms/signals`)        | Formulários e validação (mesmas regras do back)          |
| Tailwind CSS 4                                 | Estilos (tokens de cor em `src/styles.css`)              |
| `animate.enter` / `animate.leave`              | Animações nativas do Angular com CSS                     |
| Ícones Lucide                                  | Desenhos SVG em `src/app/shared/icones.ts`               |
| Vitest                                         | Testes (`npm test -- --watch=false`)                     |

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

Outros comandos: `npm run build` (versão de produção em `dist/`) e `npm test -- --watch=false` (testes).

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
| Painel, Clínicas, Setores, Convênios, Medicamentos, Histórico, Usuários | ADMINISTRADOR |
| Agendamentos | todos (colaborador vê só a própria agenda; só admin e atendente criam e cancelam) |
| Atendimentos | ADMINISTRADOR, COLABORADOR |
| Pacientes e Prontuário | todos (conteúdo clínico do prontuário só admin e colaborador) |
| Orientações de enfermagem | ADMINISTRADOR, COLABORADOR (registrar: só colaborador COREN) |
| Meus dados | todos |
| Minha escala | COLABORADOR |

- `TELAS` (rotas) e `ACOES` (botões dentro das telas) seguem os mesmos perfis do back.
  As rotas usam `perfisGuard(...TELAS.x)` e o menu esconde o que o perfil não pode abrir.
- Tela inicial: administrador vai ao Painel; atendente e colaborador vão à Agenda.
- Para uma tela nova (ex.: prescrição): cadastre em `TELAS`, crie a rota com `canActivate: [perfisGuard(...TELAS.nova)]`
  e adicione o item em `MENU` (`layout/shell.ts`).
- Esconder tela ou botão é só usabilidade: quem bloqueia de verdade é o back (403). Por isso todas as telas tratam o 403.

## Funcionalidades

### Administração (perfil ADMINISTRADOR)

- **Painel** (`/painel`): resumo das alterações administrativas dos últimos 30 dias (por área, por ação e por usuário)
  e contagem de clínicas ativas e inativas.
- **Clínicas** (`/clinicas`): cadastro, edição, busca (nome, nome fantasia, CNPJ, cidade) e inativação com motivo /
  reativação.
- **Setores** (`/setores`): cadastro por clínica, com contato e responsável, inativação e reativação.
- **Convênios** (`/convenios`): cadastro (registro ANS com 6 dígitos, CNPJ), inativação e reativação.
- **Medicamentos** (`/medicamentos`): catálogo (nome, dosagem, validade, fabricante), cadastro com estoque inicial,
  edição, movimentação de estoque e inativação/reativação.
- **Usuários** (`/usuarios`): lista com filtros (status, perfil, clínica, busca), cadastro e edição com vários perfis,
  dados de conselho obrigatórios para profissional de saúde (o perfil COLABORADOR não muda depois do cadastro),
  redefinição de senha e inativação/reativação.
- **Escala de trabalho**: na lista de usuários, o ícone de calendário do profissional abre a escala: carga horária,
  horas escaladas x carga e horários por dia com o turno (manhã, tarde, noite). Erros do back (sobreposição,
  ultrapassar a carga) aparecem na tela.
- **Histórico** (`/logs`): tabela paginada do log administrativo, por padrão dos últimos 30 dias, com filtros de período,
  ação, área e CPF de quem fez. Reconhece as áreas novas (escala, orientação de enfermagem, paciente, prontuário,
  medicamento).

### Atendimento

- **Pacientes** (`/pacientes`): cadastro, busca por nome/CPF, filtro de ativos/inativos, consulta, edição e
  inativação/reativação. Administradores e atendentes gerenciam; colaboradores apenas consultam. Nascimento, telefone e
  e-mail são opcionais. Um novo paciente gera um único prontuário. Pacientes inativos não aparecem para novos
  agendamentos (a API também rejeita), e consultas já agendadas são preservadas.
- **Agendamentos** (`/agendamentos`): agenda do dia e nova consulta, com cadastro rápido de paciente em gaveta.
  O seletor mostra especialidade e conselho do profissional; ao escolher profissional e dia aparecem os horários da
  escala, os horários livres (clique para escolher) e os ocupados. Se o profissional não atende no dia, o agendamento
  fica bloqueado; sem escala cadastrada, qualquer horário é aceito.
- **Atendimentos** (`/atendimentos`): o profissional inicia o atendimento a partir de um agendamento e o finaliza.
  O botão "Orientações" abre o prontuário do paciente já filtrado pelas orientações daquele atendimento.
- **Prontuário** (`/pacientes/:idPaciente/prontuario`): identificação, convênio, status e histórico paginado dos
  atendimentos com detalhe em gaveta. Administrador e atendente vinculam/removem convênio ativo
  (lista mínima `/api/prontuarios/convenios`). Só o administrador inativa/reativa; inativar exige motivo e a API bloqueia
  se houver consulta em andamento. Atendente vê só os dados administrativos (o front nem busca o conteúdo clínico).
- **Orientações de enfermagem**: seção no prontuário e tela própria (`/orientacoes`) com todas, mais recentes primeiro,
  filtro por tipo e autoria com o conselho. Só colaborador COREN registra; só quem registrou altera; quem registrou ou o
  administrador inativa (a orientação continua no histórico).

### Para todos

- **Meus dados** (`/meus-dados`): dados do usuário logado (inclusive conselho e carga horária) e troca de senha.
- **Minha escala** (`/minha-escala`, profissional de saúde): horários da semana e horas escaladas x carga, só leitura.

### Prévias sem back-end (só em desenvolvimento)

Com `npm start`, as telas abaixo usam dados fictícios locais e não alteram o banco:
`/preview/setores`, `/preview/convenios`, `/preview/pacientes` e `/preview/pacientes/1/prontuario`.

## Estrutura

```
src/app/
  core/
    api/modelos.ts      tipos de todos os DTOs do back
    api/erros.ts        converte erros HTTP em { status, mensagem, campos } (403 vira "acesso negado")
    api/usuarios-api.ts usuários, senha, escala e carga horária
    api/preview.interceptor.ts  dados fictícios das telas de prévia
    auth/               sessão (JWT + /api/usuarios/me), permissões, guards e interceptor
    formatacao.ts       máscaras e rótulos (perfis, dias, turnos, ações e áreas do log)
  shared/               componentes reutilizáveis: campo, campo-selecao, gaveta, escala-semana, ícone, toasts...
  layout/shell.*        menu lateral (filtrado por perfil) e controle da sessão
  paginas/
    login/ painel/ clinicas/ setores/ convenios/ pacientes/ prontuario/ agendamentos/ atendimentos/
    medicamentos/       catálogo e estoque de medicamentos
    usuarios/           gestão de usuários e escala do profissional
    orientacoes/        orientações de enfermagem
    logs/               histórico administrativo
    meus-dados/ minha-escala/
```

## Pendências conhecidas

- **Inativação de clínica com motivo e nome fantasia** depende da branch `feature/seguranca-medicacao-relatorios`
  do back. Enquanto ela não estiver na main do back, a inativação usa o `DELETE` antigo (sem guardar o motivo):
  ver `paginas/clinicas/clinicas-api.ts`.
- O atendimento devolvido pelo back não traz `idPaciente`; o atalho para as orientações descobre o paciente pelo agendamento.
- Antes da implantação, aplicar a migração do back `docs/sql/prontuario.sql` (o `docs/sql/escala_trabalho.sql` é opcional: só remove colunas antigas sem uso).
- Melhorias: preencher endereço pelo CEP (ViaCEP), máscaras de CNPJ/telefone.

## Fluxo de Git

- `main`: versão estável. Ninguém faz commit direto nela.
- Cada tarefa em uma branch própria a partir da `main` (ex.: `feature/prescricao`) e depois um Pull Request para a `main`.
