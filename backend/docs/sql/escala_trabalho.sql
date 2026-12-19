-- Opcional: remove as colunas antigas de escala_trabalho, que deixaram de ser usadas.
-- A escala agora usa dia_semana_escala, horario_inicio_escala, horario_fim_escala, turno_escala e id_colaborador.
-- Pode ser executado novamente. Não executar enquanto alguém rodar uma versão antiga do back que ainda mapeie essas colunas.
BEGIN;

ALTER TABLE escala_trabalho DROP COLUMN IF EXISTS horario_escala_trabalho;
ALTER TABLE escala_trabalho DROP COLUMN IF EXISTS carga_horaria_semanal_escala_trabalho;
ALTER TABLE escala_trabalho DROP COLUMN IF EXISTS id_usuario;

COMMIT;
