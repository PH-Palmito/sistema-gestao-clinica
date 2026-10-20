# Prontuário integrado a pacientes e atendimentos

O prontuário continua sendo criado exclusivamente na mesma transação de cadastro do paciente. A gestão usa o registro existente, sem substituir IDs, excluir registros clínicos ou criar um segundo prontuário.

## API e permissões

Todas as rotas exigem JWT e origem permitida, como as APIs já existentes. O prefixo abaixo é `/api/pacientes/{idPaciente}/prontuario`.

| Método | Complemento | Permissão | Comportamento |
| --- | --- | --- | --- |
| GET | nenhum | Administrador, atendente e colaborador | Dados administrativos, paciente, convênio e status; não retorna conteúdo clínico. |
| PUT | `/convenio` | Administrador e atendente | Recebe `{ "idConvenio": 1 }`; só aceita convênio ativo. `null` remove o vínculo. |
| PATCH | `/inativar` | Administrador | Recebe `{ "motivo": "..." }`, obrigatório até 500 caracteres. Bloqueia se houver atendimento em andamento. |
| PATCH | `/reativar` | Administrador | Reativa o mesmo prontuário; motivo e data de inativação anteriores ficam preservados na auditoria. |
| GET | `/atendimentos?page=0` | Administrador e colaborador | Histórico paginado, 10 registros por página, ordenado por início e ID decrescentes. |
| GET | `/atendimentos/{idAtendimento}` | Administrador e colaborador | Detalhe de uma consulta do mesmo prontuário. |

`GET /api/prontuarios/convenios` lista somente ID e razão social dos convênios ativos, para administrador e atendente; a recepção não precisa de acesso ao CRUD administrativo de convênios.

O administrador consulta todos os registros do paciente; o colaborador consulta somente seus próprios atendimentos, mantendo a restrição já aplicada na listagem de atendimentos. Atendente não recebe sintomas, diagnóstico, classificação ou tratamento. Tentativas de acessar consulta de outro paciente/profissional retornam 404, e rotas clínicas são bloqueadas para atendente com 403.

O detalhe aproveita sintomas, diagnóstico, horários e profissional já registrados no atendimento, além de classificação e tratamento quando presentes no modelo. Não implementa cadastro de prescrição, classificação ou orientações de enfermagem.

## Status e continuidade clínica

Inativar guarda motivo e data, bloqueia o início de novos atendimentos e mantém o histórico consultável. Não inativa o paciente nem cancela suas reservas. Reativar permite novamente iniciar consultas no mesmo registro.

O início do atendimento e as alterações do prontuário usam bloqueio de escrita no mesmo prontuário. A inativação não pode vencer uma consulta já iniciada e deixar um atendimento em curso em prontuário inativo. A edição do convênio e as mudanças de status registram eventos `PRONTUARIO` no serviço de auditoria existente, na mesma transação.

## Implantação e validação

Aplicar `docs/sql/prontuario.sql` antes da implantação no PostgreSQL. O script é idempotente e só acrescenta os campos de motivo/data de inativação. Ele não foi executado no banco compartilhado durante o desenvolvimento. Em instalação sem a evolução de pacientes, aplicar primeiro `docs/sql/pacientes.sql`.

Executar `mvnw.cmd test` com Java 21. Os testes usam H2 em memória, JWT real e origem permitida, sem conectar ao Supabase. `ProntuarioIntegracaoTest` cobre consulta administrativa, convênio e auditoria, permissões de conteúdo clínico, vínculo com o paciente correto, status/motivo, continuidade dos atendimentos, paginação e concorrência entre início e inativação.
