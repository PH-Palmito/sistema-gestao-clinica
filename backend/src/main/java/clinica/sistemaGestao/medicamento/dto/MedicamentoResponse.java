package clinica.sistemaGestao.medicamento.dto;

import java.time.LocalDate;
import clinica.sistemaGestao.domain.entity.Medicamento;

public record MedicamentoResponse(Long idMedicamento, String nomeMedicamento, Integer estoqueMedicamento,
        String dosagemMedicamento, LocalDate validadeMedicamento, LocalDate cadastroMedicamento,
        Boolean statusMedicamento, String fabricanteMedicamento) {
    public static MedicamentoResponse from(Medicamento m) {
        return new MedicamentoResponse(m.getIdMedicamento(), m.getNomeMedicamento(), m.getEstoqueMedicamento(),
                m.getDosagemMedicamento(), m.getValidadeMedicamento(), m.getCadastroMedicamento(),
                m.getStatusMedicamento(), m.getFabricanteMedicamento());
    }
}
