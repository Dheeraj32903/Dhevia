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

import com.klef.sdb.dto.BookingRequest;
import com.klef.sdb.dto.BookingResponse;
import com.klef.sdb.service.BookingService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@Validated
@RequiredArgsConstructor
@RequestMapping("/booking")
@Tag(name = "5. Booking Service", description = "Endpoints for ticket booking, seat reservation, booking updates, cancellations, and reservation history")
public class BookingController {

	private final BookingService bookingService;

	// ==================== 1. Booking CRUD ====================

	@Operation(summary = "Book Event Tickets")
	@PostMapping("/add")
	public ResponseEntity<BookingResponse> saveBooking(@Valid @RequestBody BookingRequest request) {
		return new ResponseEntity<>(bookingService.saveBooking(request), HttpStatus.CREATED);
	}

	@Operation(summary = "Display All Bookings")
	@GetMapping("/displayall")
	public ResponseEntity<List<BookingResponse>> getAllBookings() {
		return ResponseEntity.ok(bookingService.getAllBookings());
	}

	@Operation(summary = "Display Booking by ID")
	@GetMapping("/display/{id}")
	public ResponseEntity<BookingResponse> getBookingById(
			@Parameter(description = "Booking ID", example = "1") @PathVariable Long id) {
		return ResponseEntity.ok(bookingService.getBookingById(id));
	}

	@Operation(summary = "Update Booking Ticket Quantity")
	@PutMapping("/update/{id}")
	public ResponseEntity<BookingResponse> updateBooking(
			@Parameter(description = "Booking ID to update", example = "1") @PathVariable Long id,
			@Valid @RequestBody BookingRequest request) {
		return ResponseEntity.ok(bookingService.updateBooking(id, request));
	}

	@Operation(summary = "Cancel Booking")
	@DeleteMapping("/delete/{id}")
	public ResponseEntity<String> deleteBooking(
			@Parameter(description = "Booking ID to cancel", example = "1") @PathVariable Long id) {
		bookingService.deleteBooking(id);
		return ResponseEntity.ok("Booking cancelled successfully.");
	}

	// ==================== 2. Filter / Query Endpoints ====================

	@Operation(summary = "Display Bookings by Customer ID")
	@GetMapping("/displaybyuser")
	public ResponseEntity<List<BookingResponse>> displayBookingsByUserId(
			@Parameter(description = "Customer User ID", example = "1") @RequestParam Long userId) {
		return ResponseEntity.ok(bookingService.getBookingsByUserId(userId));
	}

	@Operation(summary = "Display Bookings by Event ID")
	@GetMapping("/displaybyevent")
	public ResponseEntity<List<BookingResponse>> displayBookingsByEventId(
			@Parameter(description = "Event ID", example = "1") @RequestParam Long eventId) {
		return ResponseEntity.ok(bookingService.getBookingsByEventId(eventId));
	}
}
