-- Aplicar no PostgreSQL antes de iniciar a versão com gestão de prontuários.
-- Somente acrescenta campos; preserva pacientes, status e atendimentos existentes.
BEGIN;
ALTER TABLE prontuario ADD COLUMN IF NOT EXISTS motivo_inativacao_prontuario varchar(500);
ALTER TABLE prontuario ADD COLUMN IF NOT EXISTS data_inativacao_prontuario timestamp;
COMMIT;
