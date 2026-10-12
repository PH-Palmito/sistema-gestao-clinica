package clinica.sistemaGestao.security.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;

import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import org.springframework.security.web.SecurityFilterChain;

import lombok.RequiredArgsConstructor;

@Configuration
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

	private final UserDetailsService userDetailsService;

	@Bean
	public SecurityFilterChain securityFilterChain(HttpSecurity http) {

		http.csrf(csrf -> csrf.disable())

				.sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))

				.authorizeHttpRequests(auth -> auth

						.requestMatchers("/api/admin/**").hasRole("ADMINISTRADOR")

						.requestMatchers("/api/atendimentos/**").hasAnyRole("ADMINISTRADOR", "COLABORADOR")

						.requestMatchers("/api/prescricoes/**").hasAnyRole("ADMINISTRADOR", "COLABORADOR")

						.requestMatchers("/api/agendamentos/**").hasAnyRole("ADMINISTRADOR", "ATENDENTE")

						.requestMatchers("/api/pacientes/**").hasAnyRole("ADMINISTRADOR", "ATENDENTE")

						.requestMatchers("/api/estoque/**").hasAnyRole("ADMINISTRADOR", "COLABORADOR")

						.anyRequest().authenticated())

				.httpBasic(basic -> {
				});

		return build(http);
	}

	private SecurityFilterChain build(HttpSecurity http) {
		try {
			return http.build();
		} catch (Exception e) {
			throw new IllegalStateException("Erro ao configurar Spring Security", e);
		}
	}

	@Bean
	public PasswordEncoder passwordEncoder() {
		return new BCryptPasswordEncoder();
	}

	@Bean
	public AuthenticationManager authenticationManager(PasswordEncoder passwordEncoder) {

		DaoAuthenticationProvider provider = new DaoAuthenticationProvider(userDetailsService);

		provider.setPasswordEncoder(passwordEncoder);

		return new ProviderManager(provider);
	}
}