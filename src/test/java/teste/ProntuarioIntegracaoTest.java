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
    properties = {"spring.datasource.url=jdbc:h2:mem:prontuarios;DB_CLOSE_DELAY=-1", "spring.jpa.open-in-view=false"})
class ProntuarioIntegracaoTest {
    @LocalServerPort int port;
    @Autowired EntityManager em;
    @Autowired TransactionTemplate tx;
    @Autowired PasswordEncoder encoder;
    private final HttpClient client = HttpClient.newHttpClient();
    private final JsonMapper json = JsonMapper.builder().build();
    private static final AtomicLong sequencia = new AtomicLong(80000000000L);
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


    private long criarConvenio(boolean ativo) {
        return tx.execute(s -> {
            Convenio c = new Convenio(); c.setRazaoSocialConvenio("Convênio de teste " + sequencia.incrementAndGet());
            c.setCnpjConvenio(String.valueOf(sequencia.incrementAndGet())); c.setRegistroAnsConvenio(String.valueOf(sequencia.incrementAndGet()));
            c.setStatusConvenio(ativo); em.persist(c); return c.getIdConvenio();
        });
    }
    private String base(long paciente) { return "/api/pacientes/" + paciente + "/prontuario"; }
    private long iniciar(long paciente, String horario, String token) throws Exception {
        long id = ok("POST", "/api/agendamentos", recepcao, agenda(paciente, horario), 201).get("idAgendamento").asLong();
        return ok("POST", "/api/atendimentos", token,
            "{\"idAgendamento\":" + id + ",\"sintomasAtendimento\":\"Sintomas fictícios\",\"diagnosticoColaboradorAtendimento\":\"Diagnóstico de teste\"}", 201).get("idAtendimento").asLong();
    }
    private void finalizar(long atendimento, String token) throws Exception { ok("PATCH", "/api/atendimentos/" + atendimento + "/finalizar", token, null, 200); }

    @Test void consultaProntuarioExistenteSemCriarOutroESeparaDadosAdministrativos() throws Exception {
        long paciente = criar("Paciente do prontuário").get("idPaciente").asLong(); long original = prontuario(paciente);
        var p = ok("GET", base(paciente), recepcao, null, 200);
        assertEquals(original, p.get("idProntuario").asLong());
        assertEquals(paciente, p.get("paciente").get("idPaciente").asLong());
        assertTrue(p.get("statusProntuario").asBoolean()); assertTrue(p.get("idConvenio").isNull());
        assertFalse(p.has("atendimentos")); assertFalse(p.toString().contains("diagnosticoColaboradorAtendimento"));
        ok("GET", base(paciente), profissional, null, 200);
        assertEquals(original, prontuario(paciente));
        assertEquals(401, request("GET", base(paciente), null, null).statusCode());
        ok("GET", base(999999999L), admin, null, 404);
    }

    @Test void recepcaoVinculaTrocaERemoveSomenteConvenioAtivoComAuditoria() throws Exception {
        long paciente = criar("Convênio no prontuário").get("idPaciente").asLong();
        long ativo = criarConvenio(true), outro = criarConvenio(true), inativo = criarConvenio(false);
        var opcoes = ok("GET", "/api/prontuarios/convenios", recepcao, null, 200);
        assertTrue(opcoes.toString().contains(String.valueOf(ativo))); assertFalse(java.util.stream.StreamSupport.stream(opcoes.spliterator(), false).anyMatch(c -> c.get("idConvenio").asLong() == inativo));
        assertEquals(ativo, ok("PUT", base(paciente)+"/convenio", recepcao, "{\"idConvenio\":"+ativo+"}", 200).get("idConvenio").asLong());
        ok("PUT", base(paciente)+"/convenio", admin, "{\"idConvenio\":"+outro+"}", 200);
        ok("PUT", base(paciente)+"/convenio", recepcao, "{\"idConvenio\":"+inativo+"}", 400);
        ok("PUT", base(paciente)+"/convenio", recepcao, "{\"idConvenio\":999999999}", 404);
        ok("PUT", base(paciente)+"/convenio", recepcao, "{\"idConvenio\":-1}", 400);
        assertEquals(outro, ok("GET", base(paciente), admin, null, 200).get("idConvenio").asLong());
        assertTrue(ok("PUT", base(paciente)+"/convenio", recepcao, "{\"idConvenio\":null}", 200).get("idConvenio").isNull());
        Long total = tx.execute(s -> em.createQuery("select count(l) from LogAdministrativo l where l.entidadeLog='PRONTUARIO' and l.idEntidadeLog=:id", Long.class).setParameter("id", prontuario(paciente)).getSingleResult());
        assertEquals(3L, total.longValue());
    }

    @Test void historicoEDetalhesRespeitamPacienteEPermissoesDosColaboradores() throws Exception {
        long paciente = criar("Histórico clínico").get("idPaciente").asLong();
        long a = iniciar(paciente, "10:00", profissional); finalizar(a, profissional);
        String cpfOutro = criarUsuario("COLABORADOR"), outro = login(cpfOutro);
        idProfissional = tx.execute(s -> em.createQuery("select u.idUsuario from Usuario u where u.cpfUsuario=:cpf", Long.class).setParameter("cpf", cpfOutro).getSingleResult());
        long b = iniciar(paciente, "11:00", outro); finalizar(b, outro);
        assertEquals(2, ok("GET", base(paciente)+"/atendimentos", admin, null, 200).get("content").size());
        var meus = ok("GET", base(paciente)+"/atendimentos", profissional, null, 200).get("content");
        assertEquals(1, meus.size()); assertEquals(a, meus.get(0).get("idAtendimento").asLong());
        assertEquals("Sintomas fictícios", ok("GET", base(paciente)+"/atendimentos/"+a, profissional, null, 200).get("atendimento").get("sintomasAtendimento").asText());
        ok("GET", base(paciente)+"/atendimentos/"+b, profissional, null, 404);
        ok("GET", base(paciente)+"/atendimentos/"+b, admin, null, 200);
        long outroPaciente = criar("Outro paciente").get("idPaciente").asLong();
        ok("GET", base(outroPaciente)+"/atendimentos/"+a, admin, null, 404);
        ok("GET", base(paciente)+"/atendimentos", recepcao, null, 403);
        ok("GET", base(paciente)+"/atendimentos/"+a, recepcao, null, 403);
    }

    @Test void inativacaoExigeMotivoEBloqueiaNovosAtendimentosSemPerderHistorico() throws Exception {
        long paciente = criar("Status do prontuário").get("idPaciente").asLong(); long original = prontuario(paciente);
        long a = iniciar(paciente, "10:00", profissional);
        ok("PATCH", base(paciente)+"/inativar", admin, "{\"motivo\":\"Arquivo administrativo\"}", 400);
        finalizar(a, profissional);
        ok("PATCH", base(paciente)+"/inativar", admin, "{\"motivo\":\"   \"}", 400);
        var p = ok("PATCH", base(paciente)+"/inativar", admin, "{\"motivo\":\"  Arquivo administrativo  \"}", 200);
        assertFalse(p.get("statusProntuario").asBoolean()); assertEquals("Arquivo administrativo", p.get("motivoInativacaoProntuario").asText());
        assertFalse(p.get("dataInativacaoProntuario").isNull());
        assertEquals(1, ok("GET", base(paciente)+"/atendimentos", admin, null, 200).get("content").size());
        long agenda = ok("POST", "/api/agendamentos", recepcao, agenda(paciente, "11:00"), 201).get("idAgendamento").asLong();
        String consulta = "{\"idAgendamento\":"+agenda+",\"sintomasAtendimento\":\"Teste\",\"diagnosticoColaboradorAtendimento\":\"Teste\"}";
        ok("POST", "/api/atendimentos", profissional, consulta, 400);
        var reativado = ok("PATCH", base(paciente)+"/reativar", admin, null, 200);
        assertTrue(reativado.get("statusProntuario").asBoolean()); assertTrue(reativado.get("motivoInativacaoProntuario").isNull());
        ok("POST", "/api/atendimentos", profissional, consulta, 201); assertEquals(original, prontuario(paciente));
    }

    @Test void somenteAdministradorAlteraStatusEColaboradorNaoAlteraConvenio() throws Exception {
        long paciente = criar("Permissões").get("idPaciente").asLong();
        ok("PATCH", base(paciente)+"/inativar", recepcao, "{\"motivo\":\"Teste\"}", 403);
        ok("PATCH", base(paciente)+"/inativar", profissional, "{\"motivo\":\"Teste\"}", 403);
        ok("PATCH", base(paciente)+"/reativar", recepcao, null, 403);
        ok("PATCH", base(paciente)+"/reativar", profissional, null, 403);
        ok("PUT", base(paciente)+"/convenio", profissional, "{\"idConvenio\":null}", 403);
        ok("GET", "/api/prontuarios/convenios", profissional, null, 403);
    }

    @Test void inicioEInativacaoConcorrentesNaoDeixamAtendimentoEmProntuarioInativo() throws Exception {
        long paciente = criar("Concorrência do prontuário").get("idPaciente").asLong();
        long agendamento = ok("POST", "/api/agendamentos", recepcao, agenda(paciente, "12:00"), 201).get("idAgendamento").asLong();
        String consulta = "{\"idAgendamento\":"+agendamento+",\"sintomasAtendimento\":\"Teste\",\"diagnosticoColaboradorAtendimento\":\"Teste\"}";
        var inicio = CompletableFuture.supplyAsync(() -> { try { return request("POST", "/api/atendimentos", profissional, consulta).statusCode(); } catch (Exception e) { throw new RuntimeException(e); } });
        var arquivo = CompletableFuture.supplyAsync(() -> { try { return request("PATCH", base(paciente)+"/inativar", admin, "{\"motivo\":\"Arquivo de teste\"}").statusCode(); } catch (Exception e) { throw new RuntimeException(e); } });
        int statusInicio = inicio.join(), statusArquivo = arquivo.join();
        assertTrue((statusInicio == 201 && statusArquivo == 400) || (statusInicio == 400 && statusArquivo == 200),
            "inicio="+statusInicio+", inativacao="+statusArquivo);
        boolean ativo = ok("GET", base(paciente), admin, null, 200).get("statusProntuario").asBoolean();
        int registros = ok("GET", base(paciente)+"/atendimentos", admin, null, 200).get("content").size();
        assertEquals(ativo ? 1 : 0, registros);
    }

    @Test void historicoTemPaginacaoEOrdenacaoEstavel() throws Exception {
        long paciente = criar("Paginação").get("idPaciente").asLong(); long ultimo = 0;
        for(int i = 0; i < 12; i++) { ultimo = iniciar(paciente, String.format("13:%02d", i), profissional); finalizar(ultimo, profissional); }
        var pagina0 = ok("GET", base(paciente)+"/atendimentos?page=0", admin, null, 200);
        assertEquals(10, pagina0.get("content").size()); assertEquals(12, pagina0.get("page").get("totalElements").asInt());
        assertEquals(ultimo, pagina0.get("content").get(0).get("idAtendimento").asLong());
        assertEquals(2, ok("GET", base(paciente)+"/atendimentos?page=1", admin, null, 200).get("content").size());
        ok("GET", base(paciente)+"/atendimentos?page=-1", admin, null, 400);
    }
}

