# Gestão de pacientes

Gestão de pacientes integrada a agendamento e atendimento, mantendo `/api/pacientes`, os identificadores existentes e a criação transacional de um único prontuário por paciente.

## Contrato HTTP

Todas as operações exigem JWT. Administrador e atendente gerenciam pacientes; colaborador apenas consulta.

O filtro de origem e o CORS usam `cors.origens-permitidas`, cujo padrão é `http://localhost:4200`. As chamadas à API, inclusive login, precisam enviar `Origin` permitido; o preflight `OPTIONS` é tratado pelo CORS do Spring. O proxy Angular já envia a origem correspondente.

| Método | URL | Operação |
| --- | --- | --- |
| POST | `/api/pacientes` | Cadastro; cria paciente ativo e prontuário na mesma transação; devolve 201. |
| GET | `/api/pacientes?ativo=true&busca=ana` | Lista ordenada por nome e ID. Filtros opcionais por status e nome/CPF. Sem filtros, mantém a lista completa usada pelas versões anteriores. |
| GET | `/api/pacientes/{id}` | Consulta os dados do paciente. |
| PUT | `/api/pacientes/{id}` | Atualiza dados sem recriar prontuário, alterar status ou sobrescrever data de cadastro. |
| DELETE | `/api/pacientes/{id}` | Inativa, preservando todos os vínculos. |
| PATCH | `/api/pacientes/{id}/reativar` | Reativa e permite novos agendamentos. |

Corpo de POST e PUT:

```json
{
  "nomePaciente": "Nome do paciente",
  "cpfPaciente": "70000000001",
  "dataNascimentoPaciente": "2000-01-01",
  "telefonePaciente": "71999990001",
  "emailPaciente": "exemplo@example.com"
}
```

Apenas nome e CPF são obrigatórios. O cadastro rápido já existente na agenda, que envia somente esses dois campos, continua válido. Nascimento não pode estar no futuro; telefone precisa ter DDD e 10 ou 11 dígitos; e-mail deve ser válido. CPF e telefone aceitam máscaras usuais e são armazenados sem pontuação. A regra de CPF mantém os 11 dígitos já exigidos pelo sistema.

A resposta acrescenta `idPaciente`, `dataCadastroPaciente` e `statusPaciente` aos dados. Os campos de contato e nascimento podem ser nulos; pacientes legados podem ter data de cadastro nula. CPF duplicado é rejeitado no cadastro e na edição, com proteção de unicidade também no banco para requisições simultâneas.

## Integração com agenda, atendimento e auditoria

- A tela de agenda consulta `GET /api/pacientes?ativo=true`; a API também impede um novo agendamento para paciente inativo, inclusive se uma tela antiga ainda o tiver selecionado.
- Inativar não cancela agendamentos já existentes nem altera o status do prontuário. Consultas anteriormente agendadas podem ser conduzidas e encerradas pelo profissional responsável.
- Edição, inativação e reativação preservam o mesmo ID do paciente, prontuário e histórico. O gerenciamento completo do prontuário continua fora deste módulo.
- Cadastro e alterações geram logs `PACIENTE` no serviço de auditoria existente, na mesma transação.
- O carregamento de perfis no login e a montagem das listagens clínicas são transacionais para funcionar com `spring.jpa.open-in-view=false`.

## Banco e testes

O projeto mantém a configuração atual de atualização JPA para desenvolvimento. Para implantação PostgreSQL, o script `docs/sql/pacientes.sql` adiciona os campos de forma idempotente, mantém pacientes existentes ativos e cria a restrição única do CPF. A migração interrompe a transação se houver CPF duplicado; não tenta mesclar ou excluir registros automaticamente. O script não foi executado em banco compartilhado nesta implementação.

Execute `mvnw.cmd test` com Java 21. Os testes carregam `src/test/resources/application.properties`, usando somente H2 em memória e um segredo exclusivo de testes. Não precisam de `.env` e não acessam o Supabase.

`PacienteIntegracaoTest` cobre HTTP com login/JWT real, permissões, origem permitida/bloqueada e preflight CORS, cadastro rápido, normalização e validação, edição, filtros, inativação/reativação, prontuário único, CPF duplicado inclusive em paralelo e a sequência agenda → atendimento → encerramento com os mesmos vínculos.
