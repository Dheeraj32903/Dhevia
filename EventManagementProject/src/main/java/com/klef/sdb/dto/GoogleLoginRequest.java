package com.klef.sdb.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GoogleLoginRequest {

	@NotBlank(message = "Google credential token or email is required")
	private String credential;

	private String email;
	private String name;
	private String googleId;
}
