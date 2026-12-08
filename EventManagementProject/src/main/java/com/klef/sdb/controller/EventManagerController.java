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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.klef.sdb.dto.BookedCustomerResponse;
import com.klef.sdb.dto.EventManagerRequest;
import com.klef.sdb.dto.EventManagerResponse;
import com.klef.sdb.dto.EventResponse;
import com.klef.sdb.service.EventManagerService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@Validated
@RequiredArgsConstructor
@RequestMapping("/eventmanager")
@Tag(name = "2. Event Manager Service", description = "Endpoints for Event Manager registration, profile management, organized events, and attendee tracking")
public class EventManagerController {

	private final EventManagerService eventManagerService;

	// ==================== 1. Event Manager CRUD ====================

	@Operation(summary = "Register New Event Manager")
	@PostMapping({"/add", "/register"})
	public ResponseEntity<EventManagerResponse> addEventManager(@Valid @RequestBody EventManagerRequest request) {
		return new ResponseEntity<>(eventManagerService.saveEventManager(request), HttpStatus.CREATED);
	}

	@Operation(summary = "Display All Event Managers")
	@GetMapping("/displayall")
	public ResponseEntity<List<EventManagerResponse>> getAllEventManagers() {
		return ResponseEntity.ok(eventManagerService.getAllEventManagers());
	}

	@Operation(summary = "Display Event Manager by ID")
	@GetMapping("/display/{id}")
	public ResponseEntity<EventManagerResponse> getEventManagerById(
			@Parameter(description = "Event Manager ID", example = "1") @PathVariable Long id) {
		return ResponseEntity.ok(eventManagerService.getEventManagerById(id));
	}

	@Operation(summary = "Update Event Manager Profile")
	@PutMapping("/update/{id}")
	public ResponseEntity<EventManagerResponse> updateEventManager(
			@Parameter(description = "Event Manager ID to update", example = "1") @PathVariable Long id,
			@Valid @RequestBody EventManagerRequest request) {
		return ResponseEntity.ok(eventManagerService.updateEventManager(id, request));
	}

	@Operation(summary = "Delete Event Manager Account")
	@DeleteMapping("/delete/{id}")
	public ResponseEntity<String> deleteEventManager(
			@Parameter(description = "Event Manager ID to delete", example = "1") @PathVariable Long id) {
		eventManagerService.deleteEventManager(id);
		return ResponseEntity.ok("Event Manager deleted successfully.");
	}

	// ==================== 2. Manager's Events & Attendees ====================

	@Operation(summary = "View Events Conducted by Manager")
	@GetMapping("/events/{managerId}")
	public ResponseEntity<List<EventResponse>> getEventsByManager(
			@Parameter(description = "Event Manager ID", example = "1") @PathVariable Long managerId) {
		return ResponseEntity.ok(eventManagerService.viewEventsByManager(managerId));
	}

	@Operation(summary = "View Customers Who Booked Manager's Events")
	@GetMapping("/displaybookedcustomers")
	public ResponseEntity<List<BookedCustomerResponse>> displayBookedCustomers(
			@Parameter(description = "Event Manager ID", example = "1") @RequestParam Long managerId) {
		return ResponseEntity.ok(eventManagerService.getBookedCustomersByManager(managerId));
	}
}
