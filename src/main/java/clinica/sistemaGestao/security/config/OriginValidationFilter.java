package clinica.sistemaGestao.security.config;

import java.io.IOException;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class OriginValidationFilter extends OncePerRequestFilter {
	
	@Value("${app.security.allowed-origin}")
	private String allowedOrigin;
	@Override
	protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
			throws ServletException, IOException {
		String origin=request.getHeader("orogin");
		if(origin==null || !allowedOrigin.equals(origin)) {
			response.sendError(HttpServletResponse.SC_FORBIDDEN,"Origem não autorizada");
			return;
		}
		filterChain.doFilter(request, response);
	}

}
