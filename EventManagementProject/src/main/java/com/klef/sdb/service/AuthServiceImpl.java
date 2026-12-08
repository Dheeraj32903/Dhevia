package com.klef.sdb.service;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.klef.sdb.dto.GoogleLoginRequest;
import com.klef.sdb.dto.LoginRequest;
import com.klef.sdb.dto.LoginResponse;
import com.klef.sdb.entity.Admin;
import com.klef.sdb.entity.EventManager;
import com.klef.sdb.entity.User;
import com.klef.sdb.exception.UnauthorizedException;
import com.klef.sdb.repository.AdminRepository;
import com.klef.sdb.repository.EventManagerRepository;
import com.klef.sdb.repository.UserRepository;
import com.klef.sdb.security.JwtUtil;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Handles unified credential authentication across Admin, Event Manager, and Customer tables,
 * as well as Google OAuth sign-in for Customers, issuing signed JWT tokens on success.
 */
@Service
@Slf4j
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

	private final AdminRepository adminRepository;
	private final EventManagerRepository eventManagerRepository;
	private final UserRepository userRepository;
	private final JwtUtil jwtUtil;
	private final PasswordEncoder passwordEncoder;
	private final ObjectMapper objectMapper = new ObjectMapper();

	/**
	 * Verifies a raw password against the stored BCrypt hash (with plain-text fallback
	 * solely for legacy pre-migration records that do not start with a BCrypt prefix).
	 */
	private boolean verifyPassword(String rawPassword, String storedPassword) {
		if (rawPassword == null || storedPassword == null) {
			return false;
		}
		String cleanRaw = rawPassword.trim();
		String cleanStored = storedPassword.trim();

		if (cleanStored.startsWith("$2a$") || cleanStored.startsWith("$2b$") || cleanStored.startsWith("$2y$")) {
			return passwordEncoder.matches(cleanRaw, cleanStored) || passwordEncoder.matches(rawPassword, cleanStored);
		}
		return cleanRaw.equals(cleanStored) || rawPassword.equals(storedPassword);
	}

	@Override
	public LoginResponse login(LoginRequest request) {
		String identifier = (request.getIdentifier() != null && !request.getIdentifier().isBlank())
				? request.getIdentifier()
				: request.getEmail();

		if (identifier == null || identifier.isBlank()) {
			throw new IllegalArgumentException("Identifier (Username or Email) is required");
		}

		String password = request.getPassword();
		if (password == null || password.isBlank()) {
			throw new IllegalArgumentException("Password is required");
		}

		String cleanIdentifier = identifier.trim();

		// 1. Check Admin account
		Optional<Admin> adminOpt = isAdminAlias(cleanIdentifier)
				? adminRepository.findByUsername("admin")
				: adminRepository.findByUsernameIgnoreCase(cleanIdentifier);

		if (adminOpt.isPresent()) {
			Admin admin = adminOpt.get();
			if (verifyPassword(password, admin.getPassword())) {
				String token = jwtUtil.generateToken(1L, admin.getUsername(), "ADMIN", "Administrator");
				return LoginResponse.builder()
						.id(1L)
						.name("Administrator")
						.email(admin.getUsername())
						.role("ADMIN")
						.token(token)
						.accessToken(token)
						.message("Admin Login Successful")
						.success(true)
						.build();
			}
		}

		// 2. Check Event Manager account (by email or contact)
		Optional<EventManager> managerOpt = eventManagerRepository.findByEmailIgnoreCase(cleanIdentifier)
				.or(() -> eventManagerRepository.findByContact(cleanIdentifier));

		if (managerOpt.isPresent()) {
			EventManager manager = managerOpt.get();
			if (verifyPassword(password, manager.getPassword())) {
				String token = jwtUtil.generateToken(manager.getId(), manager.getEmail(), "EVENT_MANAGER", manager.getName());
				return LoginResponse.builder()
						.id(manager.getId())
						.name(manager.getName())
						.email(manager.getEmail())
						.contact(manager.getContact())
						.role("EVENT_MANAGER")
						.token(token)
						.accessToken(token)
						.message("Event Manager Login Successful")
						.success(true)
						.build();
			}
		}

		// 3. Check Customer / User account (by email, contact, or name)
		Optional<User> userOpt = userRepository.findByEmailIgnoreCase(cleanIdentifier)
				.or(() -> userRepository.findByContact(cleanIdentifier))
				.or(() -> userRepository.findByNameIgnoreCase(cleanIdentifier));

		if (userOpt.isPresent()) {
			User user = userOpt.get();
			if (verifyPassword(password, user.getPassword())) {
				if ("INACTIVE".equalsIgnoreCase(user.getStatus())) {
					throw new UnauthorizedException("Your account has been deactivated. Please contact support.");
				}
				String role = (user.getRole() != null && !user.getRole().isBlank()) ? user.getRole() : "USER";
				String token = jwtUtil.generateToken(user.getId(), user.getEmail(), role, user.getName());
				return LoginResponse.builder()
						.id(user.getId())
						.name(user.getName())
						.email(user.getEmail())
						.contact(user.getContact())
						.role(role)
						.status(user.getStatus())
						.token(token)
						.accessToken(token)
						.message("User Login Successful")
						.success(true)
						.build();
			}
		}

		throw new UnauthorizedException("Invalid credentials. Please check your email and password.");
	}

	@Override
	public LoginResponse googleLogin(GoogleLoginRequest request) {
		String email = null;
		String name = null;

		if (request.getCredential() != null && request.getCredential().contains(".")) {
			try {
				String[] parts = request.getCredential().split("\\.");
				if (parts.length >= 2) {
					String payloadJson = new String(Base64.getUrlDecoder().decode(parts[1]), StandardCharsets.UTF_8);
					@SuppressWarnings("unchecked")
					Map<String, Object> claims = objectMapper.readValue(payloadJson, Map.class);
					if (claims.get("email") != null) {
						email = claims.get("email").toString().toLowerCase().trim();
					}
					if (claims.get("name") != null) {
						name = claims.get("name").toString();
					}
				}
			} catch (Exception ex) {
				log.warn("Failed to decode Google JWT token: {}", ex.getMessage());
			}
		}

		if (email == null && request.getEmail() != null) {
			email = request.getEmail().toLowerCase().trim();
		}
		if (name == null && request.getName() != null) {
			name = request.getName().trim();
		}

		if (email == null || email.isBlank()) {
			throw new IllegalArgumentException("Valid Google email is required for authentication");
		}

		// Prevent privilege escalation via Google OAuth
		if (adminRepository.existsById(email) || "admin".equalsIgnoreCase(email)) {
			throw new UnauthorizedException("Administrative accounts must authenticate using password credentials.");
		}
		if (eventManagerRepository.existsByEmail(email)) {
			throw new UnauthorizedException("This email is registered to an Event Manager organization. Please sign in with your organizer password.");
		}

		User user = userRepository.findByEmail(email).orElse(null);
		if (user == null) {
			String uniqueContact = "9" + String.format("%09d", Math.abs(email.hashCode() % 1000000000L));
			String fallbackName = email.contains("@") ? email.split("@")[0] : "Google User";
			user = User.builder()
					.name(name != null && !name.isBlank() ? name : fallbackName)
					.email(email)
					.password(passwordEncoder.encode("GOOGLE_OAUTH_" + UUID.randomUUID()))
					.contact(uniqueContact)
					.role("USER")
					.status("ACTIVE")
					.build();
			user = userRepository.save(user);
			log.info("Registered new user via Google login: ID={}, Email={}", user.getId(), user.getEmail());
		} else if ("INACTIVE".equalsIgnoreCase(user.getStatus())) {
			throw new UnauthorizedException("Your account has been deactivated. Please contact support.");
		}

		String token = jwtUtil.generateToken(user.getId(), user.getEmail(), "USER", user.getName());

		return LoginResponse.builder()
				.id(user.getId())
				.name(user.getName())
				.email(user.getEmail())
				.contact(user.getContact())
				.role("USER")
				.status(user.getStatus())
				.token(token)
				.accessToken(token)
				.message("Google Login Successful")
				.success(true)
				.build();
	}

	private boolean isAdminAlias(String identifier) {
		return identifier.equalsIgnoreCase("admin")
				|| identifier.equalsIgnoreCase("admin@event.com")
				|| identifier.equalsIgnoreCase("admin@gmail.com")
				|| identifier.equalsIgnoreCase("admin@dhevia.com")
				|| identifier.equalsIgnoreCase("administrator");
	}
}
