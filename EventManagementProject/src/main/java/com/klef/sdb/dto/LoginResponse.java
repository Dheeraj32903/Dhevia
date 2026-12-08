package com.klef.sdb.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class LoginResponse {
	private Long id;
	private String name;
	private String email;
	private String contact;
	private String role; // "ADMIN", "EVENT_MANAGER", or "USER"
	private String status; // "ACTIVE" or "INACTIVE"
	private String token;
	private String accessToken;
	private String message;
	private boolean success;
}
