-- Aplicar no PostgreSQL durante a implantação, antes de subir a nova versão.
-- Não exclui pacientes, prontuários nem agendamentos. Pode ser executado novamente.
BEGIN;

DO $$
BEGIN
    IF EXISTS (SELECT cpf_paciente FROM paciente WHERE cpf_paciente IS NOT NULL
               GROUP BY cpf_paciente HAVING count(*) > 1) THEN
        RAISE EXCEPTION 'Existem CPFs duplicados em paciente. Corrija os vínculos antes de aplicar a unicidade.';
    END IF;
END $$;

ALTER TABLE paciente ADD COLUMN IF NOT EXISTS data_nascimento_paciente date;
ALTER TABLE paciente ADD COLUMN IF NOT EXISTS telefone_paciente varchar(255);
ALTER TABLE paciente ADD COLUMN IF NOT EXISTS email_paciente varchar(255);
ALTER TABLE paciente ADD COLUMN IF NOT EXISTS data_cadastro_paciente date;
ALTER TABLE paciente ADD COLUMN IF NOT EXISTS status_paciente boolean DEFAULT true;
UPDATE paciente SET status_paciente = true WHERE status_paciente IS NULL;
ALTER TABLE paciente ALTER COLUMN status_paciente SET DEFAULT true;
ALTER TABLE paciente ALTER COLUMN status_paciente SET NOT NULL;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint
                   WHERE conname = 'uk_paciente_cpf' AND conrelid = 'paciente'::regclass) THEN
        ALTER TABLE paciente ADD CONSTRAINT uk_paciente_cpf UNIQUE (cpf_paciente);
    END IF;
END $$;

COMMIT;
