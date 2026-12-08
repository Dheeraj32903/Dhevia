package com.klef.sdb.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LoginRequest {

	@NotBlank(message = "Identifier (Email or Username) is required")
	@JsonAlias({"username", "login", "email", "identifier"})
	private String identifier;

	@NotBlank(message = "Password is required")
	private String password;

	private String role; // Ignored for authorization - backend strictly determines role

	// Backwards compatibility getter/setter for any code referencing getEmail/setEmail
	public String getEmail() {
		return identifier;
	}

	public void setEmail(String email) {
		this.identifier = email;
	}
}
