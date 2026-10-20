# Escala de trabalho, carga horária e orientações de enfermagem

Todas as rotas exigem JWT e o header `Origin` permitido (o proxy Angular já envia `http://localhost:4200`).
Erros seguem o formato padrão `{ "status", "mensagem", "campos" }`: 400 para regra de negócio/validação,
403 sem permissão, 404 não encontrado.

## Escala de trabalho e carga horária (colaboradores)

A escala fica na tabela `escala_trabalho`, ligada à tabela `colaborador` (médicos, enfermeiros e demais
profissionais com conselho). Cada linha é um horário semanal de disponibilidade: dia da semana + início + fim.
Um colaborador pode ter vários horários no mesmo dia (ex.: manhã e tarde), desde que não se sobreponham.
A carga horária semanal contratada fica em `colaborador.carga_horaria_semanal`.

| Método | URL | Perfil | Operação |
| --- | --- | --- | --- |
| GET | `/api/admin/colaboradores/{id}/escala` | ADMINISTRADOR, ATENDENTE | Semana do colaborador: carga, horas escaladas e horários |
| PUT | `/api/admin/colaboradores/{id}/carga-horaria` | ADMINISTRADOR | Define a carga semanal `{ "cargaHorariaSemanal": 40 }` (1 a 168) |
| POST | `/api/admin/colaboradores/{id}/escala` | ADMINISTRADOR | Adiciona horário; 201 |
| PUT | `/api/admin/colaboradores/{id}/escala/{idEscala}` | ADMINISTRADOR | Altera horário |
| DELETE | `/api/admin/colaboradores/{id}/escala/{idEscala}` | ADMINISTRADOR | Remove horário; 204 |
| GET | `/api/usuarios/me/escala` | COLABORADOR | Escala do colaborador logado |
| GET | `/api/agendamentos/profissionais/{id}/disponibilidade?dia=2026-10-20` | ADMINISTRADOR, ATENDENTE, COLABORADOR | Horários de atendimento no dia e horários já reservados |

Corpo de POST/PUT de horário:

```json
{ "diaSemana": "SEGUNDA", "horarioInicio": "08:00", "horarioFim": "12:00" }
```

- `diaSemana`: `SEGUNDA`, `TERCA`, `QUARTA`, `QUINTA`, `SEXTA`, `SABADO`, `DOMINGO`.
- `horarioFim` precisa ser depois do início; `"00:00"` significa até a meia-noite. Plantão noturno que
  atravessa a meia-noite é cadastrado em dois horários (ex.: SEGUNDA 19:00–00:00 e TERCA 00:00–07:00).
- O `turno` (`MANHA`, `TARDE`, `NOITE`) é calculado pelo horário de início (antes de 12h, antes de 18h, depois).
- Regras: só usuários do tipo colaborador; colaborador inativo não recebe horário novo; horários do mesmo dia
  não podem se sobrepor; a soma da semana não pode passar da carga horária (quando definida); a carga não pode
  ser reduzida abaixo das horas já escaladas.

Resposta da escala:

```json
{
  "idColaborador": 3, "nomeColaborador": "COLABORADOR TESTE", "tipoConselho": "CRM", "especialidade": "CLINICO GERAL",
  "cargaHorariaSemanal": 20, "minutosEscaladosSemana": 480, "horasEscaladasSemana": 8.0,
  "horarios": [
    { "idEscalaTrabalho": 1, "diaSemana": "SEGUNDA", "horarioInicio": "08:00:00", "horarioFim": "12:00:00", "turno": "MANHA", "duracaoMinutos": 240 }
  ]
}
```

A carga horária também pode ser enviada no cadastro e na edição do usuário colaborador
(`POST`/`PUT /api/admin/usuarios`), dentro de `colaborador`:
`{ "numeroConselho": "...", "especialidade": "...", "tipoConselho": "COREN", "cargaHorariaSemanal": 30 }`.
A resposta de usuário passa a trazer `colaborador.cargaHorariaSemanal`.

### Integração com a agenda

- `POST /api/agendamentos` recusa horário fora da escala com 400
  `COLABORADOR NÃO ATENDE NESSE DIA E HORÁRIO DE ACORDO COM A ESCALA`.
- Colaborador **sem nenhum horário cadastrado** continua aceitando qualquer horário (compatível com os dados
  e telas atuais).
- `GET /api/agendamentos/profissionais` agora devolve também `especialidade` e `tipoConselho`.
- A disponibilidade devolve:

```json
{
  "idColaborador": 3, "nomeColaborador": "COLABORADOR TESTE", "dia": "2026-10-26", "diaSemana": "SEGUNDA",
  "possuiEscala": true, "atendeNoDia": true,
  "horarios": [ { "diaSemana": "SEGUNDA", "horarioInicio": "08:00:00", "horarioFim": "12:00:00", "turno": "MANHA" } ],
  "horariosOcupados": [ "09:00:00" ]
}
```

`possuiEscala: false` indica colaborador ainda sem escala (a agenda aceita qualquer horário).
`horariosOcupados` ignora agendamentos cancelados.

## Orientações de enfermagem

Orientações registradas por profissionais de enfermagem para o paciente (ex.: cuidados com curativo,
horário de medicação, sinais de alerta). Ficam ligadas ao prontuário do paciente e, opcionalmente,
a um atendimento do mesmo paciente.

| Método | URL | Perfil | Operação |
| --- | --- | --- | --- |
| POST | `/api/enfermagem/orientacoes` | COLABORADOR com `tipoConselho` = `COREN` | Registra; 201 |
| GET | `/api/enfermagem/orientacoes?idPaciente=1&idAtendimento=2&tipo=MEDICACAO&ativo=true` | ADMINISTRADOR, COLABORADOR | Lista (filtros opcionais), mais recentes primeiro |
| GET | `/api/enfermagem/orientacoes/{id}` | ADMINISTRADOR, COLABORADOR | Consulta |
| PUT | `/api/enfermagem/orientacoes/{id}` | quem registrou | Altera tipo e descrição (só enquanto ativa) |
| DELETE | `/api/enfermagem/orientacoes/{id}` | quem registrou ou ADMINISTRADOR | Inativa (o registro continua no histórico) |

Corpo do POST (no PUT vão só `tipoOrientacao` e `descricaoOrientacao`):

```json
{
  "idPaciente": 1,
  "idAtendimento": 2,
  "tipoOrientacao": "CURATIVO",
  "descricaoOrientacao": "Trocar o curativo a cada 12 horas"
}
```

- `tipoOrientacao`: `MEDICACAO`, `CURATIVO`, `ALIMENTACAO`, `HIGIENE`, `REPOUSO_E_ATIVIDADE`,
  `SINAIS_DE_ALERTA`, `RETORNO`, `OUTRA`.
- `descricaoOrientacao`: obrigatória, até 2000 caracteres. `idAtendimento` é opcional, mas precisa ser do mesmo paciente.
- Colaborador com outro conselho (ex.: CRM) consulta, mas recebe 403 ao registrar. Atendente não acessa.

Resposta:

```json
{
  "idOrientacaoEnfermagem": 1, "tipoOrientacao": "CURATIVO", "descricaoOrientacao": "...",
  "dataHoraOrientacao": "2026-10-19T21:39:00", "dataAtualizacaoOrientacao": null, "statusOrientacao": true,
  "idPaciente": 1, "nomePaciente": "...", "idProntuario": 1, "idAtendimento": 2,
  "idColaborador": 4, "nomeColaborador": "ENFERMEIRA TESTE", "numeroConselhoColaborador": "654321"
}
```

Toda criação/alteração gera log na auditoria com as entidades `ESCALA_TRABALHO` e `ORIENTACAO_ENFERMAGEM`
(remoção de horário da escala aparece como `INATIVACAO`, porque a coluna `acao_log` do banco só aceita
as quatro ações existentes).

## Banco

O `ddl-auto=update` cria as colunas e a tabela novas. A tabela `escala_trabalho` estava vazia e mantém
três colunas antigas sem uso (`horario_escala_trabalho`, `carga_horaria_semanal_escala_trabalho`,
`id_usuario`); o script opcional `docs/sql/escala_trabalho.sql` as remove.

Os testes ficam em `EscalaEnfermagemIntegracaoTest` (H2, login/JWT real) e rodam com `mvnw clean test`.
