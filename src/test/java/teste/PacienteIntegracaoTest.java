package teste;

import static org.junit.jupiter.api.Assertions.*;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.time.*;
import java.util.Set;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.atomic.AtomicLong;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.support.TransactionTemplate;
import jakarta.persistence.EntityManager;
import clinica.sistemaGestao.SistemaGestaoApplication;
import clinica.sistemaGestao.domain.entity.*;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/** Testa os contratos usados pelo front, pela agenda e pelo atendimento com JPA sem Open Session in View. */
@SpringBootTest(classes = SistemaGestaoApplication.class, webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
    properties = {"spring.datasource.url=jdbc:h2:mem:pacientes;DB_CLOSE_DELAY=-1", "spring.jpa.open-in-view=false"})
class PacienteIntegracaoTest {
    @LocalServerPort int port;
    @Autowired EntityManager em;
    @Autowired TransactionTemplate tx;
    @Autowired PasswordEncoder encoder;
    private final HttpClient client = HttpClient.newHttpClient();
    private final JsonMapper json = JsonMapper.builder().build();
    private static final AtomicLong sequencia = new AtomicLong(70000000000L);
    private String admin, recepcao, profissional;
    private long idProfissional;

    @BeforeEach void preparar() throws Exception {
        admin = login(criarUsuario("ADMINISTRADOR"));
        recepcao = login(criarUsuario("ATENDENTE"));
        String cpf = criarUsuario("COLABORADOR");
        profissional = login(cpf);
        idProfissional = tx.execute(s -> em.createQuery("select u.idUsuario from Usuario u where u.cpfUsuario=:cpf", Long.class)
            .setParameter("cpf", cpf).getSingleResult());
    }

    private String criarUsuario(String perfil) {
        String cpf = String.valueOf(sequencia.incrementAndGet());
        tx.executeWithoutResult(s -> {
            Clinica c = new Clinica(); c.setRazaoSocial("Clínica de teste"); c.setCnpj(cpf + "000"); c.setStatusClinica(true); em.persist(c);
            var perfis = em.createQuery("select p from Perfil p where p.nomePerfil=:nome", Perfil.class).setParameter("nome", perfil).getResultList();
            Perfil p;
            if (perfis.isEmpty()) { p = new Perfil(); p.setNomePerfil(perfil); em.persist(p); } else p = perfis.get(0);
            Usuario u = perfil.equals("COLABORADOR") ? new Colaborador() : new Usuario();
            u.setNomeUsuario("Profissional de teste"); u.setCpfUsuario(cpf); u.setSenhaArmazenada(encoder.encode("Teste@123"));
            u.setStatusUsuario(true); u.setClinica(c); u.setPerfis(Set.of(p)); em.persist(u);
        });
        return cpf;
    }

    private HttpResponse<String> request(String metodo, String path, String token, String body) throws Exception {
        var builder = HttpRequest.newBuilder(URI.create("http://localhost:" + port + path)).timeout(Duration.ofSeconds(20))
            .header("Content-Type", "application/json").header("Origin", "http://localhost:4200");
        if (token != null) builder.header("Authorization", "Bearer " + token);
        return client.send(builder.method(metodo, body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(body)).build(), HttpResponse.BodyHandlers.ofString());
    }

    private JsonNode ok(String metodo, String path, String token, String body, int status) throws Exception {
        var resposta = request(metodo, path, token, body);
        assertEquals(status, resposta.statusCode(), resposta.body());
        return json.readTree(resposta.body());
    }

    private String login(String cpf) throws Exception {
        return ok("POST", "/api/auth/login", null, "{\"cpf\":\"" + cpf + "\",\"senha\":\"Teste@123\"}", 200).get("token").asText();
    }
    private String dados(String nome, String cpf) { return "{\"nomePaciente\":\"" + nome + "\",\"cpfPaciente\":\"" + cpf + "\"}"; }
    private JsonNode criar(String nome) throws Exception {
        return ok("POST", "/api/pacientes", recepcao, dados(nome, String.valueOf(sequencia.incrementAndGet())), 201);
    }
    private long prontuario(long paciente) {
        return tx.execute(s -> em.createQuery("select p.idProntuario from Prontuario p where p.paciente.idPaciente=:id", Long.class)
            .setParameter("id", paciente).getSingleResult());
    }
    private String agenda(long paciente, String horario) {
        return "{\"idPaciente\":" + paciente + ",\"idColaborador\":" + idProfissional + ",\"diaAgendamento\":\"" + LocalDate.now().plusDays(1) + "\",\"horarioAgendamento\":\"" + horario + "\"}";
    }

    @Test void cadastroRapidoMantemContratoDaAgendaECriaProntuario() throws Exception {
        var p = criar("Paciente do cadastro rápido");
        long id = p.get("idPaciente").asLong();
        assertTrue(p.get("statusPaciente").asBoolean());
        assertEquals(LocalDate.now().toString(), p.get("dataCadastroPaciente").asText());
        assertTrue(p.get("telefonePaciente").isNull());
        assertTrue(prontuario(id) > 0);
        assertEquals(id, ok("GET", "/api/pacientes/" + id, profissional, null, 200).get("idPaciente").asLong());
        Long logs = tx.execute(s -> em.createQuery("select count(l) from LogAdministrativo l where l.entidadeLog='PACIENTE' and l.idEntidadeLog=:id", Long.class).setParameter("id", id).getSingleResult());
        assertEquals(1L, logs.longValue());
    }

    @Test void preservaValidacaoDeOrigemDaMain() throws Exception {
        URI url = URI.create("http://localhost:" + port + "/api/pacientes");
        var semOrigem = client.send(HttpRequest.newBuilder(url).header("Authorization", "Bearer " + admin).GET().build(), HttpResponse.BodyHandlers.ofString());
        assertEquals(403, semOrigem.statusCode());
        var origemInvalida = client.send(HttpRequest.newBuilder(url).header("Authorization", "Bearer " + admin)
            .header("Origin", "http://origem-invalida.example").GET().build(), HttpResponse.BodyHandlers.ofString());
        assertEquals(403, origemInvalida.statusCode());
        var preflight = client.send(HttpRequest.newBuilder(url).header("Origin", "http://localhost:4200")
            .header("Access-Control-Request-Method", "GET").header("Access-Control-Request-Headers", "Authorization")
            .method("OPTIONS", HttpRequest.BodyPublishers.noBody()).build(), HttpResponse.BodyHandlers.ofString());
        assertEquals(200, preflight.statusCode());
        assertEquals("http://localhost:4200", preflight.headers().firstValue("Access-Control-Allow-Origin").orElse(""));
        ok("GET", "/api/pacientes", admin, null, 200);
    }

    @Test void edicaoEInativacaoPreservamAgendaProntuarioEAtendimento() throws Exception {
        var p = criar("Paciente original"); long id = p.get("idPaciente").asLong(), prontuario = prontuario(id);
        long agendamento = ok("POST", "/api/agendamentos", recepcao, agenda(id, "10:00"), 201).get("idAgendamento").asLong();
        ok("DELETE", "/api/pacientes/" + id, recepcao, null, 200);
        var atualizado = ok("PUT", "/api/pacientes/" + id, admin, dados("Paciente editado", p.get("cpfPaciente").asText()), 200);
        assertFalse(atualizado.get("statusPaciente").asBoolean());
        assertEquals(p.get("dataCadastroPaciente").asText(), atualizado.get("dataCadastroPaciente").asText());
        assertEquals(prontuario, prontuario(id));
        ok("POST", "/api/agendamentos", recepcao, agenda(id, "11:00"), 400);
        var agenda = ok("GET", "/api/agendamentos", profissional, null, 200);
        assertTrue(agenda.toString().contains("Paciente editado"));
        String consulta = "{\"idAgendamento\":" + agendamento + ",\"sintomasAtendimento\":\"Sintoma de teste\",\"diagnosticoColaboradorAtendimento\":\"Diagnóstico de teste\"}";
        long atendimento = ok("POST", "/api/atendimentos", profissional, consulta, 201).get("idAtendimento").asLong();
        assertFalse(ok("PATCH", "/api/atendimentos/" + atendimento + "/finalizar", profissional, null, 200).get("statusAtendimento").asBoolean());
        assertTrue(ok("GET", "/api/agendamentos", profissional, null, 200).toString().contains("FINALIZADO"));
        assertTrue(ok("GET", "/api/atendimentos", profissional, null, 200).toString().contains("Paciente editado"));
        assertTrue(ok("PATCH", "/api/pacientes/" + id + "/reativar", admin, null, 200).get("statusPaciente").asBoolean());
        ok("POST", "/api/agendamentos", recepcao, agenda(id, "11:00"), 201);
        assertEquals(prontuario, prontuario(id));
    }

    @Test void validaEDesformataDadosSemExigirCamposOpcionais() throws Exception {
        String cpf = String.valueOf(sequencia.incrementAndGet());
        String formatado = cpf.substring(0, 3) + "." + cpf.substring(3, 6) + "." + cpf.substring(6, 9) + "-" + cpf.substring(9);
        String body = "{\"nomePaciente\":\"  Nome de teste  \",\"cpfPaciente\":\"" + formatado + "\",\"telefonePaciente\":\"(71) 99999-0001\",\"emailPaciente\":\" teste@example.com \",\"dataNascimentoPaciente\":\"2000-01-01\"}";
        var p = ok("POST", "/api/pacientes", admin, body, 201);
        assertEquals(cpf, p.get("cpfPaciente").asText()); assertEquals("Nome de teste", p.get("nomePaciente").asText());
        assertEquals("71999990001", p.get("telefonePaciente").asText()); assertEquals("teste@example.com", p.get("emailPaciente").asText());
        ok("POST", "/api/pacientes", admin, dados("   ", "12345678901"), 400);
        ok("POST", "/api/pacientes", admin, dados("Nome", "123"), 400);
        ok("POST", "/api/pacientes", admin, body.replace("2000-01-01", LocalDate.now().plusDays(1).toString()), 400);
        ok("POST", "/api/pacientes", admin, body.replace("teste@example.com", "email-invalido"), 400);
        ok("POST", "/api/pacientes", admin, body.replace("(71) 99999-0001", "123"), 400);
    }

    @Test void cpfDuplicadoNaoCriaOutroProntuarioNemPermiteSobrescreverPaciente() throws Exception {
        var a = criar("Paciente A"); var b = criar("Paciente B");
        ok("POST", "/api/pacientes", recepcao, dados("Duplicado", a.get("cpfPaciente").asText()), 400);
        ok("PUT", "/api/pacientes/" + b.get("idPaciente").asLong(), admin, dados("Duplicado", a.get("cpfPaciente").asText()), 400);
        assertEquals("Paciente B", ok("GET", "/api/pacientes/" + b.get("idPaciente").asLong(), admin, null, 200).get("nomePaciente").asText());
    }

    @Test void cpfUnicoTambemEmCadastrosSimultaneos() throws Exception {
        String dados = dados("Cadastro concorrente", String.valueOf(sequencia.incrementAndGet()));
        var primeira = CompletableFuture.supplyAsync(() -> { try { return request("POST", "/api/pacientes", recepcao, dados).statusCode(); } catch (Exception e) { throw new RuntimeException(e); } });
        var segunda = CompletableFuture.supplyAsync(() -> { try { return request("POST", "/api/pacientes", recepcao, dados).statusCode(); } catch (Exception e) { throw new RuntimeException(e); } });
        var resultados = java.util.stream.Stream.of(primeira.join(), segunda.join()).sorted().toList();
        assertEquals(java.util.List.of(201, 400), resultados);
    }

    @Test void colaboradorConsultaMasNaoAlteraPacienteEAnonimoNaoAcessa() throws Exception {
        var p = criar("Paciente protegido"); long id = p.get("idPaciente").asLong();
        assertEquals(401, request("GET", "/api/pacientes", null, null).statusCode());
        ok("GET", "/api/pacientes", profissional, null, 200);
        ok("GET", "/api/pacientes/" + id, profissional, null, 200);
        ok("POST", "/api/pacientes", profissional, dados("Não autorizado", "12345678901"), 403);
        ok("PUT", "/api/pacientes/" + id, profissional, dados("Não autorizado", p.get("cpfPaciente").asText()), 403);
        ok("DELETE", "/api/pacientes/" + id, profissional, null, 403);
        ok("PATCH", "/api/pacientes/" + id + "/reativar", profissional, null, 403);
        ok("GET", "/api/pacientes/999999999", admin, null, 404);
    }

    @Test void filtraStatusENomeOuCpfEPreservaPacientesLegados() throws Exception {
        var p = criar("Filtro exclusivo " + sequencia.incrementAndGet()); long id = p.get("idPaciente").asLong();
        String nome = URLEncoder.encode(p.get("nomePaciente").asText(), StandardCharsets.UTF_8);
        assertEquals(1, ok("GET", "/api/pacientes?ativo=true&busca=" + nome, admin, null, 200).size());
        ok("DELETE", "/api/pacientes/" + id, recepcao, null, 200);
        String filtro = "&busca=" + p.get("cpfPaciente").asText();
        assertEquals(0, ok("GET", "/api/pacientes?ativo=true" + filtro, recepcao, null, 200).size());
        assertEquals(1, ok("GET", "/api/pacientes?ativo=false" + filtro, recepcao, null, 200).size());
        assertEquals(1, ok("GET", "/api/pacientes?busca=" + p.get("cpfPaciente").asText(), admin, null, 200).size());
        String cpfLegado = String.valueOf(sequencia.incrementAndGet());
        tx.executeWithoutResult(s -> em.createNativeQuery("insert into paciente (nome_paciente, cpf_paciente) values ('Paciente legado', :cpf)").setParameter("cpf", cpfLegado).executeUpdate());
        var legados = ok("GET", "/api/pacientes?ativo=true&busca=" + cpfLegado, admin, null, 200);
        assertEquals(1, legados.size()); assertTrue(legados.get(0).get("statusPaciente").asBoolean());
    }
}
