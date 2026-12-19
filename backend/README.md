# Sistema de Gestão Clínica — Back-end

API REST do sistema de gestão de uma clínica: estrutura administrativa (clínicas, setores, convênios,
usuários e auditoria), pacientes e prontuário, agenda e atendimentos, escala de trabalho dos
profissionais e orientações de enfermagem.

Projeto da disciplina de Arquitetura de Software (UCSal), turma TEDUND1BESNOTT1GR4.
O front-end em Angular fica em
[TEDUND1BESNOTT1GR4_FRONT](https://github.com/DanielTambon/TEDUND1BESNOTT1GR4_FRONT).

## Sumário

- [Tecnologias](#tecnologias)
- [Arquitetura](#arquitetura)
- [Como rodar](#como-rodar)
- [Segurança e perfis](#segurança-e-perfis)
- [API](#api)
- [Padrões da API](#padrões-da-api)
- [Banco de dados](#banco-de-dados)
- [Testes](#testes)
- [Como contribuir](#como-contribuir)
- [Problemas comuns](#problemas-comuns)
- [Documentação complementar](#documentação-complementar)

## Tecnologias

| Item | Versão / uso |
| --- | --- |
| Java | 21 |
| Spring Boot | 4 (Web MVC, Data JPA, Security, Validation) |
| Autenticação | JWT (HS256) com OAuth2 Resource Server |
| Banco | PostgreSQL no Supabase (H2 em memória nos testes) |
| ORM | Hibernate, com `ddl-auto=update` |
| Build | Maven (wrapper `mvnw` incluso) |
| Outros | Lombok, AspectJ (autorização por perfil) |

## Arquitetura

O código é organizado **por funcionalidade**: cada módulo tem seus próprios `controller`, `service`,
`repository` e `dto`. Isso deixa cada parte isolada e facilita separar os módulos em microsserviços
na próxima etapa da disciplina.

```
src/main/java/clinica/sistemaGestao/
├── agendamento/     agenda de consultas e disponibilidade dos profissionais
├── atendimento/     início e encerramento das consultas
├── auditoria/       log das ações (quem fez, o quê, quando) e relatórios
├── clinica/         cadastro de clínicas
├── convenio/        cadastro de convênios
├── domain/entity/   entidades JPA compartilhadas entre os módulos
├── enfermagem/      orientações de enfermagem ao paciente
├── paciente/        cadastro de pacientes (cria o prontuário junto)
├── perfil/          perfis de acesso
├── prontuario/      prontuário, convênio do paciente e histórico clínico
├── security/        login, JWT, CORS, filtro de origem e @ExigirPerfil
├── setor/           setores da clínica
├── shared/          tratamento global de erros e utilitários
└── usuario/         usuários, colaboradores, escala de trabalho e "meus dados"
```

Fluxo de uma requisição: `Controller` (valida o DTO) → `Service` (regras de negócio, permissão via
`@ExigirPerfil`, log de auditoria) → `Repository` (Spring Data JPA) → banco.

Padrões aplicados:
- **Factory** e **Builder** na criação de usuários e colaboradores (`UsuarioFactory`, `@SuperBuilder`).
- **DTO** em todas as entradas e saídas; as entidades nunca são expostas.
- **AOP** para autorização (`AutorizacaoAspect`).
- Herança `JOINED` entre `Usuario` e `Colaborador`.

## Como rodar

### 1. Pré-requisitos

- **JDK 21.** Confira com `java -version`. Se a máquina tiver outra versão como padrão, aponte o
  `JAVA_HOME` para o JDK 21 (exemplos abaixo).
- Acesso ao banco do Supabase. A senha é passada pelo time e **nunca vai para o Git**.

### 2. Arquivo `.env`

Na raiz do projeto, copie o modelo e preencha:

```powershell
copy .env.example .env
```

```properties
DB_PASSWORD=senha_do_supabase
JWT_SECRET=um_texto_aleatorio_com_no_minimo_32_caracteres
```

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `DB_PASSWORD` | sim | Senha do banco Supabase |
| `JWT_SECRET` | sim | Segredo que assina o JWT. **Mínimo de 32 caracteres**, senão o login falha. Cada pessoa pode usar o seu |
| `DB_URL` | não | Padrão: Session Pooler IPv4 do Supabase (porta 5432) |
| `DB_USERNAME` | não | Padrão: usuário do pooler (`postgres.<projeto>`) |
| `DB_POOL_SIZE` | não | Conexões abertas por back rodando. Padrão: 3 |

O `.env` está no `.gitignore`. Variáveis de ambiente do sistema ou da IDE também funcionam e têm prioridade.

### 3. Subir a aplicação

PowerShell (Windows):

```powershell
$env:JAVA_HOME="C:\Program Files\Eclipse Adoptium\jdk-21.0.6.7-hotspot"   # ajuste para o seu JDK 21
.\mvnw clean spring-boot:run
```

Linux, macOS ou Git Bash:

```bash
./mvnw clean spring-boot:run
```

A API está no ar em **http://localhost:8080** quando aparecer `Started SistemaGestaoApplication` no console.
Para parar, use `Ctrl+C`. **Desligue o back quando não estiver usando**, porque o banco tem limite de
conexões compartilhado pelo time (veja [Banco de dados](#banco-de-dados)).

### 4. Usar com o front-end

O front roda em **http://localhost:4200** (`npm start` no repositório do front). O proxy do Angular
encaminha `/api` para `localhost:8080` e já envia o header `Origin` exigido pelo back.

Para liberar outra origem, use a propriedade `cors.origens-permitidas` (lista separada por vírgula),
por exemplo no `.env`:

```properties
cors.origens-permitidas=http://localhost:4200,http://localhost:3000
```

## Segurança e perfis

1. `POST /api/auth/login` com `{ "cpf": "11 dígitos", "senha": "..." }` devolve `{ "token": "..." }`.
2. As demais rotas exigem `Authorization: Bearer <token>`. O token **expira em 15 minutos** e não há
   refresh token; depois disso as chamadas voltam 401 e é preciso logar de novo.
3. Toda requisição precisa do header `Origin` de uma origem permitida; sem ele o back responde 403
   (`Origem nao autorizada`). O preflight `OPTIONS` é tratado pelo CORS. Para testar no Postman ou
   Insomnia, envie `Origin: http://localhost:4200`.

Claims do token: `sub` = CPF do usuário, `perfis` = `["ROLE_ADMINISTRADOR", ...]`.

| Perfil | Quem é | Acesso hoje |
| --- | --- | --- |
| `ADMINISTRADOR` | Gestão da clínica | Tudo, incluindo cadastros administrativos e auditoria |
| `ATENDENTE` | Recepção | Pacientes, agenda, convênio do prontuário e consulta de escala |
| `COLABORADOR` | Médicos, enfermeiros e demais profissionais com conselho (CRM, COREN...) | Própria agenda, atendimentos, prontuário clínico e orientações de enfermagem |

Um usuário pode ter mais de um perfil, e todos os perfis acessam `/api/usuarios/me`. Usuário inativo
não consegue fazer login. A permissão é verificada no back (`@ExigirPerfil` nos services); esconder
botões no front é só usabilidade.

## API

Base: `http://localhost:8080`. As exclusões são **lógicas**: `DELETE` inativa e `PATCH .../reativar`
reativa, preservando o histórico.

### Autenticação e usuário logado

| Método | Rota | Perfil |
| --- | --- | --- |
| POST | `/api/auth/login` | público |
| GET | `/api/usuarios/me` | qualquer |
| PATCH | `/api/usuarios/me/senha` — `{ senhaAtual, novaSenha }` | qualquer |
| GET | `/api/usuarios/me/escala` | COLABORADOR |

### Administração (ADMINISTRADOR)

| Recurso | Rotas |
| --- | --- |
| Clínicas | `POST/GET /api/admin/clinicas`, `GET/PUT/DELETE /api/admin/clinicas/{id}`, `PATCH /{id}/reativar` |
| Setores | `POST/GET /api/admin/setores`, `GET/PUT/DELETE /api/admin/setores/{id}`, `PATCH /{id}/reativar` |
| Convênios | `POST/GET /api/admin/convenios`, `GET/PUT/DELETE /api/admin/convenios/{id}`, `PATCH /{id}/reativar` |
| Usuários | `POST/GET /api/admin/usuarios` (filtros `ativo`, `perfil`, `idClinica`, `idSetor`, `busca`), `GET/PUT/DELETE /{id}`, `PATCH /{id}/reativar`, `PATCH /{id}/senha` |
| Auditoria | `GET /api/admin/logs` (filtros `inicio`, `fim`, `acao`, `entidade`, `idEntidade`, `cpfUsuario`; paginado), `GET /api/admin/logs/resumo` |

As listagens aceitam `?ativo=true` ou `?ativo=false`.

### Escala de trabalho e carga horária

| Método | Rota | Perfil |
| --- | --- | --- |
| GET | `/api/admin/colaboradores/{id}/escala` | ADMINISTRADOR, ATENDENTE |
| PUT | `/api/admin/colaboradores/{id}/carga-horaria` — `{ cargaHorariaSemanal }` | ADMINISTRADOR |
| POST | `/api/admin/colaboradores/{id}/escala` — `{ diaSemana, horarioInicio, horarioFim }` | ADMINISTRADOR |
| PUT, DELETE | `/api/admin/colaboradores/{id}/escala/{idEscala}` | ADMINISTRADOR |

`diaSemana` vai de `SEGUNDA` a `DOMINGO`. Horários do mesmo dia não podem se sobrepor, e a soma da
semana não pode passar da carga horária. Detalhes em [docs/escala-enfermagem.md](docs/escala-enfermagem.md).

### Pacientes e prontuário

| Método | Rota | Perfil |
| --- | --- | --- |
| POST, PUT, DELETE, PATCH `/reativar` | `/api/pacientes[/{id}]` | ADMINISTRADOR, ATENDENTE |
| GET | `/api/pacientes` (filtros `ativo`, `busca`), `/api/pacientes/{id}` | todos |
| GET | `/api/pacientes/{idPaciente}/prontuario` | todos |
| PUT | `/api/pacientes/{idPaciente}/prontuario/convenio` — `{ idConvenio }` | ADMINISTRADOR, ATENDENTE |
| PATCH | `/api/pacientes/{idPaciente}/prontuario/inativar` — `{ motivo }`, e `/reativar` | ADMINISTRADOR |
| GET | `/api/pacientes/{idPaciente}/prontuario/atendimentos[/{idAtendimento}]` | ADMINISTRADOR, COLABORADOR |
| GET | `/api/prontuarios/convenios` (convênios ativos para seleção) | ADMINISTRADOR, ATENDENTE |

O cadastro do paciente cria o prontuário na mesma transação. Ver [docs/pacientes.md](docs/pacientes.md)
e [docs/prontuario.md](docs/prontuario.md).

### Agenda e atendimentos

| Método | Rota | Perfil |
| --- | --- | --- |
| POST | `/api/agendamentos` — `{ idPaciente, idColaborador, diaAgendamento, horarioAgendamento }` | ADMINISTRADOR, ATENDENTE |
| GET | `/api/agendamentos?dia=AAAA-MM-DD` | todos (o colaborador vê só a própria agenda) |
| GET | `/api/agendamentos/profissionais` | ADMINISTRADOR, ATENDENTE |
| GET | `/api/agendamentos/profissionais/{id}/disponibilidade?dia=AAAA-MM-DD` | todos |
| PATCH | `/api/agendamentos/{id}/cancelar` | ADMINISTRADOR, ATENDENTE |
| POST | `/api/atendimentos` — `{ idAgendamento, sintomasAtendimento, diagnosticoColaboradorAtendimento }` | COLABORADOR do agendamento |
| GET | `/api/atendimentos` | ADMINISTRADOR, COLABORADOR |
| PATCH | `/api/atendimentos/{id}/finalizar` | COLABORADOR do atendimento |

Status do agendamento: `AGENDADO` → `EM_ATENDIMENTO` → `FINALIZADO`, ou `CANCELADO`.
Se o profissional tiver escala cadastrada, a agenda recusa horários fora dela.

### Orientações de enfermagem

| Método | Rota | Perfil |
| --- | --- | --- |
| POST | `/api/enfermagem/orientacoes` — `{ idPaciente, idAtendimento?, tipoOrientacao, descricaoOrientacao }` | COLABORADOR com conselho COREN |
| GET | `/api/enfermagem/orientacoes` (filtros `idPaciente`, `idAtendimento`, `tipo`, `ativo`), `/{id}` | ADMINISTRADOR, COLABORADOR |
| PUT | `/api/enfermagem/orientacoes/{id}` | quem registrou |
| DELETE | `/api/enfermagem/orientacoes/{id}` | quem registrou ou ADMINISTRADOR |

`tipoOrientacao`: `MEDICACAO`, `CURATIVO`, `ALIMENTACAO`, `HIGIENE`, `REPOUSO_E_ATIVIDADE`,
`SINAIS_DE_ALERTA`, `RETORNO` ou `OUTRA`.

## Padrões da API

- **JSON** na entrada e na saída. Datas em `AAAA-MM-DD`, horários em `HH:mm`, data e hora em ISO-8601.
- **CPF, CNPJ e telefone** aceitam máscara e são gravados só com dígitos.
- **Erros** sempre no mesmo formato:

  ```json
  { "timestamp": "...", "status": 400, "mensagem": "EMAIL JÁ CADASTRADO", "campos": {} }
  ```

  | Status | Quando |
  | --- | --- |
  | 400 | Validação ou regra de negócio. Em erro de validação, `campos` traz `{ "campo": "mensagem" }` |
  | 401 | Sem token, token inválido ou expirado |
  | 403 | Sem permissão (`SEM_PERMISSAO`) ou origem não autorizada |
  | 404 | Recurso não encontrado |

- **Auditoria:** toda criação, alteração, inativação e reativação grava um registro em `log_administrativo`
  com o usuário que fez a ação, na mesma transação.

## Banco de dados

- **PostgreSQL no Supabase**, acessado pelo **Session Pooler (IPv4)**. O host direto
  (`db.<projeto>.supabase.co`) só tem IPv6 e não funciona em várias redes, como a Wi-Fi da faculdade.
- O Session Pooler aceita **15 conexões no total, somando todo o time**. Por isso cada back rodando
  abre no máximo `DB_POOL_SIZE` conexões (padrão 3).
- O esquema é atualizado pelo Hibernate (`ddl-auto=update`). Os scripts SQL de implantação ficam em
  [docs/sql](docs/sql), e os modelos conceitual e lógico (brModelo) em `docs/banco de dados`.
- **Atenção com enums:** colunas `@Enumerated(EnumType.STRING)` ganham um `CHECK` no Postgres com os
  valores existentes, e o `ddl-auto=update` **não** atualiza esse `CHECK`. Ao acrescentar um valor a um
  enum já gravado no banco, crie também um script SQL que ajuste a constraint.

## Testes

```powershell
.\mvnw clean test
```

Os testes usam **H2 em memória** (`src/test/resources/application.properties`), então não precisam de
`.env` nem acessam o Supabase. Há dois tipos:
- **Unitários** dos services, com Mockito.
- **De integração** (`*IntegracaoTest`): sobem a aplicação numa porta aleatória e fazem login e chamadas
  HTTP reais. Cobrem permissões, regras de negócio e o fluxo agenda → atendimento → prontuário.

## Como contribuir

1. Crie uma branch a partir da `main`: `feature/<nome>`, `fix/<nome>` ou `refactor/<nome>`.
2. Mantenha o padrão de pacotes por funcionalidade e use DTOs nas rotas.
3. Toda regra de permissão fica no service com `@ExigirPerfil`, e toda ação administrativa registra log.
4. Escreva os commits no padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br/), em
   português: `feat: ...`, `fix: ...`, `refactor: ...`, `test: ...`, `docs: ...` ou `chore: ...`.
5. Rode `.\mvnw clean test` antes de abrir o Pull Request para a `main`.
6. Nunca suba o `.env` nem senhas.

## Problemas comuns

| Sintoma | Causa e solução |
| --- | --- |
| `max clients reached in session mode` | As 15 conexões do pooler estão ocupadas. Desliguem os backs parados. Para contornar, use o pooler em modo transação: `DB_URL=jdbc:postgresql://aws-0-us-east-1.pooler.supabase.com:6543/postgres?sslmode=require&prepareThreshold=0` |
| `password authentication failed` | O `.env` está ausente, fora da raiz do projeto ou com a senha errada |
| `Could not resolve placeholder 'JWT_SECRET'` ou erro ao logar | Falta o `JWT_SECRET` no `.env`, ou ele tem menos de 32 caracteres |
| Toda chamada responde 403 `Origem nao autorizada` | Falta o header `Origin` (Postman/curl) ou a origem não está em `cors.origens-permitidas` |
| `ClassNotFoundException` ou testes falhando sem motivo | Arquivos compilados antigos, comum em pasta do OneDrive. Rode sempre com `clean` |
| VS Code com pastas vermelhas e o erro *"Flexible Constructor Bodies"* | Alarme falso da extensão Java com o Lombok; o Maven compila normalmente. Use *Java: Clean Java Language Server Workspace* |
| `release version 21 not supported` | O Maven está usando outro JDK. Ajuste o `JAVA_HOME` para o JDK 21 |

## Documentação complementar

- [docs/pacientes.md](docs/pacientes.md): gestão de pacientes e integração com a agenda
- [docs/prontuario.md](docs/prontuario.md): prontuário, convênio e histórico clínico
- [docs/escala-enfermagem.md](docs/escala-enfermagem.md): escala de trabalho, carga horária,
  disponibilidade na agenda e orientações de enfermagem
- [docs/sql](docs/sql): scripts de implantação no PostgreSQL
