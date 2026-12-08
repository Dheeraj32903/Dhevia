package com.klef.sdb.configuration;

import java.util.Arrays;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import com.klef.sdb.security.JwtAuthenticationFilter;

import lombok.RequiredArgsConstructor;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity(prePostEnabled = true)
@RequiredArgsConstructor
public class SecurityConfig {

	private final JwtAuthenticationFilter jwtAuthenticationFilter;

	@Value("${app.cors.allowed-origins:http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173}")
	private String allowedOrigins;

	@Bean
	public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
		http
			.csrf(csrf -> csrf.disable())
			.cors(cors -> cors.configurationSource(corsConfigurationSource()))
			.sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
			.exceptionHandling(ex -> ex
				.authenticationEntryPoint((request, response, authException) -> {
					response.setStatus(HttpStatus.UNAUTHORIZED.value());
					response.setContentType(MediaType.APPLICATION_JSON_VALUE);
					response.getWriter().write("{\"error\":\"Unauthorized\",\"message\":\"Full authentication is required to access this resource\"}");
				})
				.accessDeniedHandler((request, response, accessDeniedException) -> {
					response.setStatus(HttpStatus.FORBIDDEN.value());
					response.setContentType(MediaType.APPLICATION_JSON_VALUE);
					response.getWriter().write("{\"error\":\"Forbidden\",\"message\":\"Access denied. You do not have permission to access this resource\"}");
				})
			)
			.authorizeHttpRequests(auth -> auth
				// 1. Preflight OPTIONS requests
				.requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

				// 2. ALB Health Checks & Actuator
				.requestMatchers("/actuator/health", "/actuator/info", "/actuator/**").permitAll()

				// 3. Swagger / OpenAPI Documentation
				.requestMatchers("/v3/api-docs/**", "/swagger-ui/**", "/swagger-ui.html", "/swagger-resources/**").permitAll()

				// 4. Public Authentication & Registration Endpoints
				.requestMatchers("/auth/**").permitAll()
				.requestMatchers(HttpMethod.POST, "/user/add", "/user/register").permitAll()

				// 5. Public Event Catalog / Search (Read Only)
				.requestMatchers(HttpMethod.GET, 
						"/event/displayall", 
						"/event/display/**", 
						"/event/displaybycategory/**", 
						"/event/displaybyvenue/**", 
						"/event/search/**",
						"/event/search"
				).permitAll()

				// 6. Admin Only Routes
				.requestMatchers("/admin/**").hasRole("ADMIN")
				.requestMatchers(HttpMethod.POST, "/eventmanager/add", "/eventmanager/register").hasRole("ADMIN")
				.requestMatchers(HttpMethod.GET, "/eventmanager/displayall").hasRole("ADMIN")
				.requestMatchers(HttpMethod.GET, "/booking/displayall").hasRole("ADMIN")

				// 7. Event Manager & Admin Routes
				.requestMatchers("/eventmanager/**").hasAnyRole("EVENT_MANAGER", "ADMIN")
				.requestMatchers(HttpMethod.POST, "/event/add").hasAnyRole("EVENT_MANAGER", "ADMIN")
				.requestMatchers(HttpMethod.PUT, "/event/update/**").hasAnyRole("EVENT_MANAGER", "ADMIN")
				.requestMatchers(HttpMethod.DELETE, "/event/delete/**").hasAnyRole("EVENT_MANAGER", "ADMIN")

				// 8. User / Customer Routes
				.requestMatchers(HttpMethod.POST, "/booking/add").hasAnyRole("USER", "ADMIN")
				.requestMatchers(HttpMethod.GET, "/booking/displaybyuser").hasAnyRole("USER", "ADMIN")
				.requestMatchers("/user/**").hasAnyRole("USER", "ADMIN")

				// 9. All other booking and general endpoints require authentication
				.requestMatchers("/booking/**").authenticated()
				.anyRequest().authenticated()
			);

		http.addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

		return http.build();
	}

	@Bean
	public CorsConfigurationSource corsConfigurationSource() {
		CorsConfiguration configuration = new CorsConfiguration();
		
		// Parse configured origins
		List<String> origins = Arrays.stream(allowedOrigins.split(","))
				.map(String::trim)
				.filter(s -> !s.isEmpty())
				.toList();
		
		if (origins.contains("*")) {
			configuration.setAllowedOriginPatterns(List.of("*"));
		} else {
			configuration.setAllowedOrigins(origins);
			configuration.setAllowedOriginPatterns(List.of(
				"https://*.amazonaws.com",
				"http://*.amazonaws.com",
				"https://*.cloudfront.net",
				"http://localhost:*",
				"http://127.0.0.1:*"
			));
		}
		configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"));
		configuration.setAllowedHeaders(List.of("Authorization", "Content-Type", "Accept", "X-Requested-With", "Origin"));
		configuration.setExposedHeaders(List.of("Authorization"));
		configuration.setAllowCredentials(true);
		configuration.setMaxAge(3600L);

		UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
		source.registerCorsConfiguration("/**", configuration);
		return source;
	}

	@Bean
	public PasswordEncoder passwordEncoder() {
		return new BCryptPasswordEncoder();
	}
}
