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

import com.klef.sdb.dto.EventRequest;
import com.klef.sdb.dto.EventResponse;
import com.klef.sdb.service.EventService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@Validated
@RequiredArgsConstructor
@RequestMapping("/event")
@Tag(name = "4. Event Service", description = "Endpoints for event publishing, catalog browsing, filtering, and lifecycle management")
public class EventController {

	private final EventService eventService;

	// ==================== 1. Event CRUD ====================

	@Operation(summary = "Create / Publish New Event")
	@PostMapping("/add")
	public ResponseEntity<EventResponse> saveEvent(@Valid @RequestBody EventRequest request) {
		return new ResponseEntity<>(eventService.saveEvent(request), HttpStatus.CREATED);
	}

	@Operation(summary = "Display All Events")
	@GetMapping("/displayall")
	public ResponseEntity<List<EventResponse>> getAllEvents() {
		return ResponseEntity.ok(eventService.getAllEvents());
	}

	@Operation(summary = "Display Event by ID")
	@GetMapping("/display/{id}")
	public ResponseEntity<EventResponse> getEventById(
			@Parameter(description = "Event ID", example = "1") @PathVariable Long id) {
		return ResponseEntity.ok(eventService.getEventById(id));
	}

	@Operation(summary = "Update Event Details")
	@PutMapping("/update/{id}")
	public ResponseEntity<EventResponse> updateEvent(
			@Parameter(description = "Event ID to update", example = "1") @PathVariable Long id,
			@Valid @RequestBody EventRequest request) {
		return ResponseEntity.ok(eventService.updateEvent(id, request));
	}

	@Operation(summary = "Delete Event")
	@DeleteMapping("/delete/{id}")
	public ResponseEntity<String> deleteEvent(
			@Parameter(description = "Event ID to delete", example = "1") @PathVariable Long id) {
		eventService.deleteEvent(id);
		return ResponseEntity.ok("Event deleted successfully.");
	}

	// ==================== 2. Filtering & Search ====================

	@Operation(summary = "Display Events by Manager ID")
	@GetMapping("/displaybymanager/{managerId}")
	public ResponseEntity<List<EventResponse>> getEventsByManager(
			@Parameter(description = "Event Manager ID", example = "1") @PathVariable Long managerId) {
		return ResponseEntity.ok(eventService.getEventsByManager(managerId));
	}

	@Operation(summary = "Display Events by Category")
	@GetMapping("/displaybycategory")
	public ResponseEntity<List<EventResponse>> getEventsByCategory(
			@Parameter(description = "Category name", example = "Music") @RequestParam String category) {
		return ResponseEntity.ok(eventService.getEventsByCategory(category));
	}

	@Operation(summary = "Display Events by Venue")
	@GetMapping("/displaybyvenue")
	public ResponseEntity<List<EventResponse>> getEventsByVenue(
			@Parameter(description = "Venue name", example = "Hyderabad") @RequestParam String venue) {
		return ResponseEntity.ok(eventService.getEventsByVenue(venue));
	}

	@Operation(summary = "Search Events (by name, category, venue, or combined)")
	@GetMapping("/search")
	public ResponseEntity<List<EventResponse>> searchEvents(
			@Parameter(description = "Event Name (case-insensitive substring)", example = "conference")
			@RequestParam(required = false) String name,
			@Parameter(description = "Category (case-insensitive substring)", example = "Technology")
			@RequestParam(required = false) String category,
			@Parameter(description = "Venue (case-insensitive substring)", example = "Vijayawada")
			@RequestParam(required = false) String venue) {
		return ResponseEntity.ok(eventService.searchEvents(name, category, venue));
	}
}
