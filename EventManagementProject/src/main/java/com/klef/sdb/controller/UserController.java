package com.klef.sdb.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.klef.sdb.dto.UserRequest;
import com.klef.sdb.dto.UserResponse;
import com.klef.sdb.service.UserService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@Validated
@RequiredArgsConstructor
@RequestMapping("/user")
@Tag(name = "3. User / Customer Service", description = "Endpoints for Customer account registration and profile management")
public class UserController {

	private final UserService userService;

	@Operation(summary = "Register New Customer")
	@PostMapping({"/add", "/register"})
	public ResponseEntity<UserResponse> saveUser(@Valid @RequestBody UserRequest request) {
		return new ResponseEntity<>(userService.saveUser(request), HttpStatus.CREATED);
	}

	@Operation(summary = "Display All Customers")
	@GetMapping("/displayall")
	public ResponseEntity<List<UserResponse>> getAllUsers() {
		return ResponseEntity.ok(userService.getAllUsers());
	}

	@Operation(summary = "Display Customer by ID")
	@GetMapping("/display/{id}")
	public ResponseEntity<UserResponse> getUserById(
			@Parameter(description = "Customer User ID", example = "1") @PathVariable Long id) {
		return ResponseEntity.ok(userService.getUserById(id));
	}

	@Operation(summary = "Update Customer Profile")
	@PutMapping("/update/{id}")
	public ResponseEntity<UserResponse> updateUser(
			@Parameter(description = "Customer User ID to update", example = "1") @PathVariable Long id,
			@Valid @RequestBody UserRequest request) {
		return ResponseEntity.ok(userService.updateUser(id, request));
	}

	@Operation(summary = "Delete Customer Account")
	@DeleteMapping("/delete/{id}")
	public ResponseEntity<String> deleteUser(
			@Parameter(description = "Customer User ID to delete", example = "1") @PathVariable Long id) {
		userService.deleteUser(id);
		return ResponseEntity.ok("User deleted successfully.");
	}
}
