package teste;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import clinica.sistemaGestao.security.config.OriginValidationFilter;
import jakarta.servlet.FilterChain;

class OriginValidationFilterTest {

    private OriginValidationFilter filter;
    private FilterChain filterChain;

    @BeforeEach
    void configurar() {
        filter = new OriginValidationFilter(
                List.of("http://localhost:4200")
        );

        filterChain = mock(FilterChain.class);
    }

    @Test
    void devePermitirOrigemAutorizada() throws Exception {

        MockHttpServletRequest request =
                new MockHttpServletRequest();

        MockHttpServletResponse response =
                new MockHttpServletResponse();

        request.setMethod("GET");
        request.addHeader(
                "Origin",
                "http://localhost:4200"
        );

        filter.doFilter(
                request,
                response,
                filterChain
        );

        verify(filterChain)
                .doFilter(request, response);

        assertEquals(
                200,
                response.getStatus()
        );
    }

    @Test
    void deveBloquearOrigemNaoAutorizada() throws Exception {

        MockHttpServletRequest request =
                new MockHttpServletRequest();

        MockHttpServletResponse response =
                new MockHttpServletResponse();

        request.setMethod("GET");
        request.addHeader(
                "Origin",
                "http://localhost:9999"
        );

        filter.doFilter(
                request,
                response,
                filterChain
        );

        assertEquals(
                403,
                response.getStatus()
        );

        verify(
                filterChain,
                never()
        ).doFilter(request, response);
    }

    @Test
    void deveBloquearRequisicaoSemOrigin() throws Exception {

        MockHttpServletRequest request =
                new MockHttpServletRequest();

        MockHttpServletResponse response =
                new MockHttpServletResponse();

        request.setMethod("GET");

        filter.doFilter(
                request,
                response,
                filterChain
        );

        assertEquals(
                403,
                response.getStatus()
        );

        verify(
                filterChain,
                never()
        ).doFilter(request, response);
    }

    @Test
    void devePermitirPreflightOptions() throws Exception {

        MockHttpServletRequest request =
                new MockHttpServletRequest();

        MockHttpServletResponse response =
                new MockHttpServletResponse();

        request.setMethod("OPTIONS");

        filter.doFilter(
                request,
                response,
                filterChain
        );

        verify(filterChain)
                .doFilter(request, response);
    }
}