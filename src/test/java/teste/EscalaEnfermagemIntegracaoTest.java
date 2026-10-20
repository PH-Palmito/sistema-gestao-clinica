package teste;

import static org.junit.jupiter.api.Assertions.*;
import java.net.URI;
import java.net.http.*;
import java.time.*;
import java.time.temporal.TemporalAdjusters;
import java.util.Set;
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

/** Escala de trabalho/carga horária dos colaboradores, disponibilidade na agenda e orientações de enfermagem. */
@SpringBootTest(classes = SistemaGestaoApplication.class, webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
    properties = {"spring.datasource.url=jdbc:h2:mem:escala;DB_CLOSE_DELAY=-1", "spring.jpa.open-in-view=false"})
class EscalaEnfermagemIntegracaoTest {
    @LocalServerPort int port;
    @Autowired EntityManager em;
    @Autowired TransactionTemplate tx;
    @Autowired PasswordEncoder encoder;
    private final HttpClient client = HttpClient.newHttpClient();
    private final JsonMapper json = JsonMapper.builder().build();
    private static final AtomicLong sequencia = new AtomicLong(80000000000L);
    private String admin, recepcao, medico, enfermeira;
    private long idMedico, idEnfermeira, idRecepcao;

    private static final LocalDate SEGUNDA = LocalDate.now().with(TemporalAdjusters.next(DayOfWeek.MONDAY));
    private static final LocalDate TERCA = SEGUNDA.plusDays(1);

    @BeforeEach void preparar() throws Exception {
        admin = login(criarUsuario("ADMINISTRADOR", null));
        String cpfRecepcao = criarUsuario("ATENDENTE", null);
        recepcao = login(cpfRecepcao);
        String cpfMedico = criarUsuario("COLABORADOR", "CRM");
        medico = login(cpfMedico);
        String cpfEnfermeira = criarUsuario("COLABORADOR", "COREN");
        enfermeira = login(cpfEnfermeira);
        idMedico = id(cpfMedico);
        idEnfermeira = id(cpfEnfermeira);
        idRecepcao = id(cpfRecepcao);
    }

    private String criarUsuario(String perfil, String conselho) {
        String cpf = String.valueOf(sequencia.incrementAndGet());
        tx.executeWithoutResult(s -> {
            Clinica c = new Clinica(); c.setRazaoSocial("Clínica de teste"); c.setCnpj(cpf + "000"); c.setStatusClinica(true); em.persist(c);
            var perfis = em.createQuery("select p from Perfil p where p.nomePerfil=:nome", Perfil.class).setParameter("nome", perfil).getResultList();
            Perfil p;
            if (perfis.isEmpty()) { p = new Perfil(); p.setNomePerfil(perfil); em.persist(p); } else p = perfis.get(0);
            Usuario u;
            if (conselho != null) {
                Colaborador col = new Colaborador(); col.setTipoConselho(conselho); col.setNumeroConselho("123" + cpf.substring(8)); u = col;
            } else u = new Usuario();
            u.setNomeUsuario(perfil + " " + (conselho == null ? "" : conselho)); u.setCpfUsuario(cpf); u.setSenhaArmazenada(encoder.encode("Teste@123"));
            u.setStatusUsuario(true); u.setClinica(c); u.setPerfis(Set.of(p)); em.persist(u);
        });
        return cpf;
    }

    private long id(String cpf) {
        return tx.execute(s -> em.createQuery("select u.idUsuario from Usuario u where u.cpfUsuario=:cpf", Long.class)
            .setParameter("cpf", cpf).getSingleResult());
    }

    private HttpResponse<String> request(String metodo, String path, String token, String body) throws Exception {
        var builder = HttpRequest.newBuilder(URI.create("http://localhost:" + port + path)).timeout(Duration.ofSeconds(20))
            .header("Content-Type", "application/json").header("Origin", "http://localhost:4200");
        if (token != null) builder.header("Authorization", "Bearer " + token);
        return client.send(builder.method(metodo, body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(body)).build(), HttpResponse.BodyHandlers.ofString());
    }

    private JsonNode ok(String metodo, String path, String token, String body, int status) throws Exception {
        var resposta = request(metodo, path, token, body);
        assertEquals(status, resposta.statusCode(), metodo + " " + path + " -> " + resposta.body());
        return resposta.body().isBlank() ? null : json.readTree(resposta.body());
    }

    private String login(String cpf) throws Exception {
        return ok("POST", "/api/auth/login", null, "{\"cpf\":\"" + cpf + "\",\"senha\":\"Teste@123\"}", 200).get("token").asText();
    }

    private String horario(String dia, String inicio, String fim) {
        return "{\"diaSemana\":\"" + dia + "\",\"horarioInicio\":\"" + inicio + "\",\"horarioFim\":\"" + fim + "\"}";
    }

    private String escala(long colaborador) { return "/api/admin/colaboradores/" + colaborador + "/escala"; }

    private long paciente() throws Exception {
        String body = "{\"nomePaciente\":\"Paciente " + sequencia.incrementAndGet() + "\",\"cpfPaciente\":\"" + sequencia.incrementAndGet() + "\"}";
        return ok("POST", "/api/pacientes", recepcao, body, 201).get("idPaciente").asLong();
    }

    private String agenda(long paciente, long colaborador, LocalDate dia, String hora) {
        return "{\"idPaciente\":" + paciente + ",\"idColaborador\":" + colaborador + ",\"diaAgendamento\":\"" + dia + "\",\"horarioAgendamento\":\"" + hora + "\"}";
    }

    @Test void escalaRespeitaCargaHorariaSobreposicaoEPermissoes() throws Exception {
        ok("PUT", "/api/admin/colaboradores/" + idMedico + "/carga-horaria", admin, "{\"cargaHorariaSemanal\":20}", 200);

        var segunda = ok("POST", escala(idMedico), admin, horario("SEGUNDA", "08:00", "12:00"), 201);
        assertEquals("MANHA", segunda.get("turno").asText());
        assertEquals(240, segunda.get("duracaoMinutos").asLong());

        ok("POST", escala(idMedico), admin, horario("SEGUNDA", "11:00", "13:00"), 400);   // sobrepõe
        ok("POST", escala(idMedico), admin, horario("TERCA", "14:00", "10:00"), 400);     // fim antes do início
        var quarta = ok("POST", escala(idMedico), admin, horario("QUARTA", "13:00", "00:00"), 201); // até meia-noite = 11h
        assertEquals("TARDE", quarta.get("turno").asText());
        ok("POST", escala(idMedico), admin, horario("SEXTA", "08:00", "14:00"), 400);     // 21h > 20h
        ok("PUT", "/api/admin/colaboradores/" + idMedico + "/carga-horaria", admin, "{\"cargaHorariaSemanal\":10}", 400); // já tem 15h

        var semana = ok("GET", escala(idMedico), recepcao, null, 200);
        assertEquals(15.0, semana.get("horasEscaladasSemana").asDouble());
        assertEquals(20, semana.get("cargaHorariaSemanal").asInt());
        assertEquals("SEGUNDA", semana.get("horarios").get(0).get("diaSemana").asText());
        assertEquals("CRM", semana.get("tipoConselho").asText());

        assertEquals(2, ok("GET", "/api/usuarios/me/escala", medico, null, 200).get("horarios").size());
        ok("GET", "/api/usuarios/me/escala", recepcao, null, 403);
        ok("POST", escala(idMedico), recepcao, horario("SEXTA", "08:00", "09:00"), 403);
        ok("POST", escala(idRecepcao), admin, horario("SEXTA", "08:00", "09:00"), 400);  // não é colaborador
        ok("DELETE", escala(idEnfermeira) + "/" + segunda.get("idEscalaTrabalho").asLong(), admin, null, 404); // horário de outro colaborador

        long idQuarta = quarta.get("idEscalaTrabalho").asLong();
        assertEquals("18:00", ok("PUT", escala(idMedico) + "/" + idQuarta, admin, horario("QUARTA", "13:00", "18:00"), 200).get("horarioFim").asText().substring(0, 5));
        ok("DELETE", escala(idMedico) + "/" + idQuarta, admin, null, 204);
        assertEquals(1, ok("GET", escala(idMedico), admin, null, 200).get("horarios").size());

        // carga horária também pode vir no cadastro/edição do usuário (usuário de outro perfil não tem)
        var usuario = ok("GET", "/api/admin/usuarios/" + idMedico, admin, null, 200);
        assertEquals(20, usuario.get("colaborador").get("cargaHorariaSemanal").asInt());

        Long logs = tx.execute(s -> em.createQuery("select count(l) from LogAdministrativo l where l.entidadeLog='ESCALA_TRABALHO'", Long.class).getSingleResult());
        assertTrue(logs >= 5);
    }

    // com spring.jpa.open-in-view=false os perfis precisam ser carregados dentro da transação de leitura
    @Test void consultasDeUsuarioCarreganPerfisSemOpenInView() throws Exception {
        assertTrue(ok("GET", "/api/admin/usuarios?ativo=true", admin, null, 200).size() >= 4);
        assertEquals("COLABORADOR", ok("GET", "/api/admin/usuarios/" + idMedico, admin, null, 200).get("perfis").get(0).asText());
        assertEquals("COREN", ok("GET", "/api/usuarios/me", enfermeira, null, 200).get("colaborador").get("tipoConselho").asText());
    }

    @Test void agendaUsaEscalaParaDisponibilidade() throws Exception {
        ok("POST", escala(idMedico), admin, horario("SEGUNDA", "08:00", "12:00"), 201);
        long paciente = paciente();

        var disponivel = ok("GET", "/api/agendamentos/profissionais/" + idMedico + "/disponibilidade?dia=" + SEGUNDA, recepcao, null, 200);
        assertTrue(disponivel.get("possuiEscala").asBoolean());
        assertTrue(disponivel.get("atendeNoDia").asBoolean());
        assertEquals("SEGUNDA", disponivel.get("diaSemana").asText());

        ok("POST", "/api/agendamentos", recepcao, agenda(paciente, idMedico, SEGUNDA, "09:00"), 201);
        ok("POST", "/api/agendamentos", recepcao, agenda(paciente, idMedico, SEGUNDA, "13:00"), 400); // fora do horário
        ok("POST", "/api/agendamentos", recepcao, agenda(paciente, idMedico, TERCA, "09:00"), 400);   // não atende na terça

        var depois = ok("GET", "/api/agendamentos/profissionais/" + idMedico + "/disponibilidade?dia=" + SEGUNDA, recepcao, null, 200);
        assertEquals("09:00", depois.get("horariosOcupados").get(0).asText().substring(0, 5));
        assertFalse(ok("GET", "/api/agendamentos/profissionais/" + idMedico + "/disponibilidade?dia=" + TERCA, recepcao, null, 200).get("atendeNoDia").asBoolean());

        // colaborador sem escala cadastrada continua aceitando qualquer horário
        var semEscala = ok("GET", "/api/agendamentos/profissionais/" + idEnfermeira + "/disponibilidade?dia=" + TERCA, recepcao, null, 200);
        assertFalse(semEscala.get("possuiEscala").asBoolean());
        assertTrue(semEscala.get("atendeNoDia").asBoolean());
        ok("POST", "/api/agendamentos", recepcao, agenda(paciente, idEnfermeira, TERCA, "15:00"), 201);

        var profissionais = ok("GET", "/api/agendamentos/profissionais", recepcao, null, 200);
        assertTrue(profissionais.toString().contains("COREN"));
    }

    @Test void orientacoesDeEnfermagemSoComCorenEVinculadasAoPaciente() throws Exception {
        long paciente = paciente(), outroPaciente = paciente();
        long agendamento = ok("POST", "/api/agendamentos", recepcao, agenda(paciente, idMedico, SEGUNDA, "10:00"), 201).get("idAgendamento").asLong();
        String consulta = "{\"idAgendamento\":" + agendamento + ",\"sintomasAtendimento\":\"Dor\",\"diagnosticoColaboradorAtendimento\":\"Lesão\"}";
        long atendimento = ok("POST", "/api/atendimentos", medico, consulta, 201).get("idAtendimento").asLong();

        String orientacao = "{\"idPaciente\":" + paciente + ",\"idAtendimento\":" + atendimento
            + ",\"tipoOrientacao\":\"CURATIVO\",\"descricaoOrientacao\":\"Trocar o curativo a cada 12 horas\"}";
        var criada = ok("POST", "/api/enfermagem/orientacoes", enfermeira, orientacao, 201);
        long id = criada.get("idOrientacaoEnfermagem").asLong();
        assertTrue(criada.get("statusOrientacao").asBoolean());
        assertEquals(atendimento, criada.get("idAtendimento").asLong());
        assertTrue(criada.get("idProntuario").asLong() > 0);
        assertEquals(idEnfermeira, criada.get("idColaborador").asLong());

        ok("POST", "/api/enfermagem/orientacoes", medico, orientacao, 403);    // CRM não registra orientação de enfermagem
        ok("POST", "/api/enfermagem/orientacoes", recepcao, orientacao, 403);
        ok("GET", "/api/enfermagem/orientacoes?idPaciente=" + paciente, recepcao, null, 403);
        ok("POST", "/api/enfermagem/orientacoes", enfermeira, orientacao.replace("\"idPaciente\":" + paciente, "\"idPaciente\":" + outroPaciente), 400); // atendimento de outro paciente
        ok("POST", "/api/enfermagem/orientacoes", enfermeira, "{\"idPaciente\":" + paciente + ",\"tipoOrientacao\":\"MEDICACAO\",\"descricaoOrientacao\":\" \"}", 400);
        ok("POST", "/api/enfermagem/orientacoes", enfermeira, "{\"idPaciente\":" + paciente + ",\"tipoOrientacao\":\"MEDICACAO\",\"descricaoOrientacao\":\"Tomar após o almoço\"}", 201);

        assertEquals(2, ok("GET", "/api/enfermagem/orientacoes?idPaciente=" + paciente, medico, null, 200).size());
        assertEquals(1, ok("GET", "/api/enfermagem/orientacoes?idAtendimento=" + atendimento, admin, null, 200).size());
        assertEquals(1, ok("GET", "/api/enfermagem/orientacoes?idPaciente=" + paciente + "&tipo=MEDICACAO", enfermeira, null, 200).size());
        assertEquals(0, ok("GET", "/api/enfermagem/orientacoes?idPaciente=" + outroPaciente, enfermeira, null, 200).size());

        String alteracao = "{\"tipoOrientacao\":\"CURATIVO\",\"descricaoOrientacao\":\"Trocar o curativo a cada 8 horas\"}";
        ok("PUT", "/api/enfermagem/orientacoes/" + id, medico, alteracao, 403);
        var alterada = ok("PUT", "/api/enfermagem/orientacoes/" + id, enfermeira, alteracao, 200);
        assertFalse(alterada.get("dataAtualizacaoOrientacao").isNull());

        ok("DELETE", "/api/enfermagem/orientacoes/" + id, medico, null, 403);
        assertFalse(ok("DELETE", "/api/enfermagem/orientacoes/" + id, admin, null, 200).get("statusOrientacao").asBoolean());
        ok("PUT", "/api/enfermagem/orientacoes/" + id, enfermeira, alteracao, 400);
        assertEquals(1, ok("GET", "/api/enfermagem/orientacoes?idPaciente=" + paciente + "&ativo=true", enfermeira, null, 200).size());
        ok("GET", "/api/enfermagem/orientacoes/999999", enfermeira, null, 404);

        Long logs = tx.execute(s -> em.createQuery("select count(l) from LogAdministrativo l where l.entidadeLog='ORIENTACAO_ENFERMAGEM'", Long.class).getSingleResult());
        assertEquals(4L, logs.longValue());
    }
}
