package com.klef.sdb.mapper;

import org.springframework.stereotype.Component;

import com.klef.sdb.dto.BookingResponse;
import com.klef.sdb.dto.EventManagerResponse;
import com.klef.sdb.dto.EventResponse;
import com.klef.sdb.dto.UserResponse;
import com.klef.sdb.entity.Booking;
import com.klef.sdb.entity.Event;
import com.klef.sdb.entity.EventManager;
import com.klef.sdb.entity.User;

/**
 * Centralizes entity-to-DTO conversion across all services to keep mapping consistent
 * and prevent exposing JPA entity proxies or password hashes in API responses.
 */
@Component
public class DtoMapper {

	public UserResponse toUserResponse(User user) {
		if (user == null) {
			return null;
		}
		String role = (user.getRole() != null && !user.getRole().isBlank()) ? user.getRole() : "USER";
		return UserResponse.builder()
				.id(user.getId())
				.name(user.getName())
				.email(user.getEmail())
				.contact(user.getContact())
				.role(role)
				.status(user.getStatus())
				.build();
	}

	public EventManagerResponse toEventManagerResponse(EventManager manager) {
		if (manager == null) {
			return null;
		}
		return EventManagerResponse.builder()
				.id(manager.getId())
				.name(manager.getName())
				.email(manager.getEmail())
				.contact(manager.getContact())
				.organization(manager.getOrganization())
				.role("EVENT_MANAGER")
				.build();
	}

	public EventResponse toEventResponse(Event event) {
		return toEventResponse(event, null);
	}

	public EventResponse toEventResponse(Event event, String message) {
		if (event == null) {
			return null;
		}
		return EventResponse.builder()
				.id(event.getId())
				.name(event.getName())
				.description(event.getDescription())
				.category(event.getCategory())
				.venue(event.getVenue())
				.startDate(event.getStartDate())
				.endDate(event.getEndDate())
				.price(event.getPrice())
				.totalSeats(event.getTotalSeats())
				.availableSeats(event.getAvailableSeats())
				.eventManager(toEventManagerResponse(event.getEventManager()))
				.createdAt(event.getCreatedAt())
				.updatedAt(event.getUpdatedAt())
				.message(message)
				.build();
	}

	public BookingResponse toBookingResponse(Booking booking) {
		return toBookingResponse(booking, null);
	}

	public BookingResponse toBookingResponse(Booking booking, String message) {
		if (booking == null) {
			return null;
		}
		return BookingResponse.builder()
				.id(booking.getId())
				.quantity(booking.getQuantity())
				.totalAmount(booking.getTotalAmount())
				.status(booking.getStatus())
				.createdAt(booking.getCreatedAt())
				.updatedAt(booking.getUpdatedAt())
				.user(toUserResponse(booking.getUser()))
				.event(toEventResponse(booking.getEvent()))
				.message(message)
				.build();
	}
}
