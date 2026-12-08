package com.klef.sdb.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.klef.sdb.dto.GoogleLoginRequest;
import com.klef.sdb.dto.LoginRequest;
import com.klef.sdb.dto.LoginResponse;
import com.klef.sdb.service.AuthService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@Validated
@RequiredArgsConstructor
@RequestMapping("/auth")
@Tag(name = "0. Authentication Service", description = "Unified JWT login endpoints for Admin, Event Manager, and Customer")
public class AuthController {

	private final AuthService authService;

	@Operation(summary = "Unified Login for Admin, Event Manager, and Customer")
	@PostMapping("/login")
	public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
		return ResponseEntity.ok(authService.login(request));
	}

	@Operation(summary = "Customer Google OAuth Login")
	@PostMapping("/google")
	public ResponseEntity<LoginResponse> googleLogin(@Valid @RequestBody GoogleLoginRequest request) {
		return ResponseEntity.ok(authService.googleLogin(request));
	}
}
