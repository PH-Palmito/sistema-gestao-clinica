package clinica.sistemaGestao.shared.util;

public final class TelefoneUtils {

    private TelefoneUtils() {
    }

    public static String normalizar(String telefone) {

        if (telefone == null || telefone.isBlank()) {
            return null;
        }

        String telefoneNormalizado = telefone.replaceAll("\\D", "");

        if (telefoneNormalizado.length() != 10
                && telefoneNormalizado.length() != 11) {

            throw new IllegalArgumentException(
                    "TELEFONE DEVE CONTER 10 OU 11 DÍGITOS");
        }

        return telefoneNormalizado;
    }
}