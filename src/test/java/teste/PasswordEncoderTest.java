package teste;

import static org.junit.jupiter.api.Assertions.*;

import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

public class PasswordEncoderTest {

    @Test
    void deveCriptografarEValidarSenha() {

        PasswordEncoder encoder = new BCryptPasswordEncoder();

        String senhaOriginal = "olamundo";

        String senhaCriptografada =
                encoder.encode(senhaOriginal);

        System.out.println("Senha original: " + senhaOriginal);
        System.out.println("Hash gerado: " + senhaCriptografada);

        assertNotEquals(senhaOriginal, senhaCriptografada);

        assertTrue(
            encoder.matches(senhaOriginal, senhaCriptografada)
        );

        assertFalse(
            encoder.matches("SenhaErrada", senhaCriptografada)
        );
    }
}