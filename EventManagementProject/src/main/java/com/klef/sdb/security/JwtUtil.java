package com.klef.sdb.security;

import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.function.Function;

import javax.crypto.SecretKey;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;

@Component
@Slf4j
public class JwtUtil {

	@Value("${app.jwt.secret:dhevia999super888secure777key666for555production444jwt333signing222token111}")
	private String jwtSecret;

	@Value("${app.jwt.expiration-ms:86400000}")
	private long jwtExpirationMs;

	private SecretKey signingKey;

	@PostConstruct
	public void init() {
		// Ensure secret key is at least 256 bits (32 bytes)
		byte[] keyBytes = jwtSecret.getBytes(StandardCharsets.UTF_8);
		if (keyBytes.length < 32) {
			String padded = String.format("%-32s", jwtSecret).replace(' ', '0');
			keyBytes = padded.getBytes(StandardCharsets.UTF_8);
		}
		this.signingKey = Keys.hmacShaKeyFor(keyBytes);
	}

	public String generateToken(Long id, String email, String role, String name) {
		Date now = new Date();
		Date expiryDate = new Date(now.getTime() + jwtExpirationMs);

		String cleanRole = role != null ? role.toUpperCase().replace("ROLE_", "") : "USER";

		return Jwts.builder()
				.subject(email)
				.claim("id", id)
				.claim("role", cleanRole)
				.claim("name", name)
				.issuedAt(now)
				.expiration(expiryDate)
				.signWith(signingKey, Jwts.SIG.HS256)
				.compact();
	}

	public String extractUsername(String token) {
		return extractClaim(token, Claims::getSubject);
	}

	public Long extractId(String token) {
		Claims claims = extractAllClaims(token);
		Object idVal = claims.get("id");
		if (idVal instanceof Number) {
			return ((Number) idVal).longValue();
		}
		if (idVal instanceof String) {
			try {
				return Long.parseLong((String) idVal);
			} catch (NumberFormatException ignored) {
			}
		}
		return null;
	}

	public String extractRole(String token) {
		Claims claims = extractAllClaims(token);
		return claims.get("role", String.class);
	}

	public String extractName(String token) {
		Claims claims = extractAllClaims(token);
		return claims.get("name", String.class);
	}

	public <T> T extractClaim(String token, Function<Claims, T> claimsResolver) {
		final Claims claims = extractAllClaims(token);
		return claimsResolver.apply(claims);
	}

	public boolean validateToken(String token) {
		try {
			Jwts.parser()
					.verifyWith(signingKey)
					.build()
					.parseSignedClaims(token);
			return true;
		} catch (ExpiredJwtException e) {
			log.warn("JWT token expired: {}", e.getMessage());
		} catch (JwtException | IllegalArgumentException e) {
			log.warn("Invalid JWT token: {}", e.getMessage());
		}
		return false;
	}

	private Claims extractAllClaims(String token) {
		return Jwts.parser()
				.verifyWith(signingKey)
				.build()
				.parseSignedClaims(token)
				.getPayload();
	}
}
