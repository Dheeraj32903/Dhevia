package com.klef.sdb.controller;

import java.util.List;
import java.util.Map;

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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.klef.sdb.dto.AdminStatisticsResponse;
import com.klef.sdb.dto.BookingResponse;
import com.klef.sdb.dto.EventManagerRequest;
import com.klef.sdb.dto.EventManagerResponse;
import com.klef.sdb.dto.EventResponse;
import com.klef.sdb.dto.UserResponse;
import com.klef.sdb.service.AdminService;
import com.klef.sdb.service.BookingService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@Validated
@RequiredArgsConstructor
@RequestMapping("/admin")
@Tag(name = "1. Admin Service", description = "Endpoints for managing Event Managers, monitoring Customers, Events, Bookings, and platform statistics")
public class AdminController {

	private final AdminService adminService;
	private final BookingService bookingService;

	// ==================== 1. Event Manager Management ====================

	@Operation(summary = "Register New Event Manager")
	@PostMapping("/manager/add")
	public ResponseEntity<EventManagerResponse> addEventManager(@Valid @RequestBody EventManagerRequest request) {
		return new ResponseEntity<>(adminService.addEventManager(request), HttpStatus.CREATED);
	}

	@Operation(summary = "View All Event Managers")
	@GetMapping("/manager/displayall")
	public ResponseEntity<List<EventManagerResponse>> getAllEventManagers() {
		return ResponseEntity.ok(adminService.viewAllEventManagers());
	}

	@Operation(summary = "View Event Manager by ID")
	@GetMapping("/manager/display/{id}")
	public ResponseEntity<EventManagerResponse> getEventManagerById(
			@Parameter(description = "Event Manager ID", example = "1") @PathVariable Long id) {
		return ResponseEntity.ok(adminService.viewEventManagerById(id));
	}

	@Operation(summary = "Update Event Manager")
	@PutMapping("/manager/update/{id}")
	public ResponseEntity<EventManagerResponse> updateEventManager(
			@Parameter(description = "Event Manager ID to update", example = "1") @PathVariable Long id,
			@Valid @RequestBody EventManagerRequest request) {
		return ResponseEntity.ok(adminService.updateEventManager(id, request));
	}

	@Operation(summary = "Delete Event Manager")
	@DeleteMapping("/manager/delete/{id}")
	public ResponseEntity<String> deleteEventManager(
			@Parameter(description = "Event Manager ID to delete", example = "1") @PathVariable Long id) {
		adminService.deleteEventManager(id);
		return ResponseEntity.ok("Event Manager deleted successfully.");
	}

	// ==================== 2. Customer / User Management ====================

	@Operation(summary = "View All Customers")
	@GetMapping("/users")
	public ResponseEntity<List<UserResponse>> getAllUsers() {
		return ResponseEntity.ok(adminService.viewAllUsers());
	}

	@Operation(summary = "View Customer by ID")
	@GetMapping("/users/{id}")
	public ResponseEntity<UserResponse> getUserById(
			@Parameter(description = "Customer User ID", example = "1") @PathVariable Long id) {
		return ResponseEntity.ok(adminService.viewUserById(id));
	}

	@Operation(summary = "View Customer Bookings")
	@GetMapping("/users/{id}/bookings")
	public ResponseEntity<List<BookingResponse>> getUserBookings(
			@Parameter(description = "Customer User ID", example = "1") @PathVariable Long id) {
		return ResponseEntity.ok(adminService.viewUserBookings(id));
	}

	@Operation(summary = "Update Customer Status (ACTIVE or INACTIVE)")
	@PutMapping("/users/{id}/status")
	public ResponseEntity<UserResponse> updateUserStatus(
			@Parameter(description = "Customer User ID", example = "1") @PathVariable Long id,
			@Parameter(description = "New status (ACTIVE or INACTIVE)", example = "INACTIVE") @RequestParam String status) {
		return ResponseEntity.ok(adminService.updateUserStatus(id, status));
	}

	@Operation(summary = "Safe Delete or Deactivate Customer")
	@DeleteMapping("/users/{id}")
	public ResponseEntity<Map<String, String>> deleteUser(
			@Parameter(description = "Customer User ID to delete/deactivate", example = "1") @PathVariable Long id) {
		String msg = adminService.deleteUser(id);
		return ResponseEntity.ok(Map.of("message", msg));
	}

	// ==================== 3. Event Management ====================

	@Operation(summary = "View All Events")
	@GetMapping("/event/displayall")
	public ResponseEntity<List<EventResponse>> getAllEvents() {
		return ResponseEntity.ok(adminService.viewAllEvents());
	}

	@Operation(summary = "Delete Event")
	@DeleteMapping("/event/delete/{id}")
	public ResponseEntity<String> deleteEvent(
			@Parameter(description = "Event ID to delete", example = "1") @PathVariable Long id) {
		adminService.deleteEvent(id);
		return ResponseEntity.ok("Event deleted successfully.");
	}

	// ==================== 4. Platform Statistics & Bookings ====================

	@Operation(summary = "Get Platform Overview Statistics")
	@GetMapping("/statistics")
	public ResponseEntity<AdminStatisticsResponse> getStatistics() {
		return ResponseEntity.ok(adminService.getPlatformStatistics());
	}

	@Operation(summary = "View All Platform Bookings")
	@GetMapping("/bookings")
	public ResponseEntity<List<BookingResponse>> getAllBookings() {
		return ResponseEntity.ok(bookingService.getAllBookings());
	}

	@Operation(summary = "Get Recent Platform Bookings")
	@GetMapping("/recent-bookings")
	public ResponseEntity<List<BookingResponse>> getRecentBookings(
			@Parameter(description = "Max records to return", example = "5")
			@RequestParam(defaultValue = "5") int limit) {
		return ResponseEntity.ok(adminService.getRecentBookings(limit));
	}
}
