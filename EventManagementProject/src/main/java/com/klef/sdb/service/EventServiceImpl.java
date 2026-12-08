package com.klef.sdb.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.klef.sdb.dto.EventRequest;
import com.klef.sdb.dto.EventResponse;
import com.klef.sdb.entity.Event;
import com.klef.sdb.entity.EventManager;
import com.klef.sdb.exception.ResourceNotFoundException;
import com.klef.sdb.exception.UnauthorizedException;
import com.klef.sdb.mapper.DtoMapper;
import com.klef.sdb.repository.BookingRepository;
import com.klef.sdb.repository.EventManagerRepository;
import com.klef.sdb.repository.EventRepository;
import com.klef.sdb.security.SecurityUtils;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class EventServiceImpl implements EventService {

	private final EventRepository eventRepository;
	private final EventManagerRepository eventManagerRepository;
	private final BookingRepository bookingRepository;
	private final DtoMapper dtoMapper;

	@Override
	@Transactional
	public EventResponse saveEvent(EventRequest request) {
		if (SecurityUtils.isEventManager()) {
			Long authManagerId = SecurityUtils.getCurrentUserId();
			if (authManagerId != null) {
				request.setEventManagerId(authManagerId);
			}
		}

		EventManager manager = validateEventManagerAndOrganizer(request.getEventManagerId(), request.getEventBy());
		String resolvedEventBy = resolveEventBy(manager, request.getEventBy());

		int total = resolveTotalSeats(request);
		if (total <= 0) {
			throw new IllegalArgumentException("Total seats must be greater than zero");
		}

		String dateStr = (request.getDate() != null && !request.getDate().isBlank())
				? request.getDate()
				: request.getStartDate() + " to " + request.getEndDate();

		Event event = Event.builder()
				.name(request.getName())
				.description(request.getDescription())
				.category(request.getCategory())
				.venue(request.getVenue())
				.startDate(request.getStartDate())
				.endDate(request.getEndDate())
				.eventBy(resolvedEventBy)
				.date(dateStr)
				.price(request.getPrice())
				.totalSeats(total)
				.availableSeats(total)
				.quantity(total)
				.eventManager(manager)
				.build();

		return dtoMapper.toEventResponse(eventRepository.save(event), "Event created successfully");
	}

	@Override
	public List<EventResponse> getAllEvents() {
		return eventRepository.findAllWithManager()
				.stream()
				.map(dtoMapper::toEventResponse)
				.toList();
	}

	@Override
	public EventResponse getEventById(Long id) {
		Event event = eventRepository.findByIdWithManager(id)
				.orElseThrow(() -> new ResourceNotFoundException("Event not found with id: " + id));
		return dtoMapper.toEventResponse(event);
	}

	@Override
	public List<EventResponse> getEventsByCategory(String category) {
		if (category == null || category.trim().isEmpty()) {
			return getAllEvents();
		}
		return eventRepository.findByCategoryIgnoreCase(category.trim())
				.stream()
				.map(dtoMapper::toEventResponse)
				.toList();
	}

	@Override
	public List<EventResponse> getEventsByVenue(String venue) {
		if (venue == null || venue.trim().isEmpty()) {
			return getAllEvents();
		}
		return eventRepository.findByVenueIgnoreCase(venue.trim())
				.stream()
				.map(dtoMapper::toEventResponse)
				.toList();
	}

	@Override
	public List<EventResponse> getEventsByManager(Long managerId) {
		return eventRepository.findByEventManagerId(managerId)
				.stream()
				.map(dtoMapper::toEventResponse)
				.toList();
	}

	@Override
	public List<EventResponse> searchEvents(String name, String category, String venue) {
		String cleanName = (name != null && !name.trim().isEmpty()) ? name.trim() : null;
		String cleanCat = (category != null && !category.trim().isEmpty()) ? category.trim() : null;
		String cleanVenue = (venue != null && !venue.trim().isEmpty()) ? venue.trim() : null;

		return eventRepository.searchEvents(cleanName, cleanCat, cleanVenue)
				.stream()
				.map(dtoMapper::toEventResponse)
				.toList();
	}

	@Override
	@Transactional
	public EventResponse updateEvent(Long id, EventRequest request) {
		Event event = eventRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Event not found with id: " + id));

		if (SecurityUtils.isEventManager()) {
			Long authManagerId = SecurityUtils.getCurrentUserId();
			if (authManagerId != null) {
				request.setEventManagerId(authManagerId);
			}
		}

		EventManager manager = validateEventManagerAndOrganizer(request.getEventManagerId(), request.getEventBy());
		if (event.getEventManager() == null || !event.getEventManager().getId().equals(request.getEventManagerId())) {
			throw new UnauthorizedException("Unauthorized: You cannot modify an event created by another Event Manager.");
		}

		String resolvedEventBy = resolveEventBy(manager, request.getEventBy());
		String dateStr = (request.getDate() != null && !request.getDate().isBlank())
				? request.getDate()
				: request.getStartDate() + " to " + request.getEndDate();

		event.setName(request.getName());
		event.setDescription(request.getDescription());
		event.setCategory(request.getCategory());
		event.setVenue(request.getVenue());
		event.setStartDate(request.getStartDate());
		event.setEndDate(request.getEndDate());
		event.setEventBy(resolvedEventBy);
		event.setDate(dateStr);
		event.setPrice(request.getPrice());
		event.setEventManager(manager);

		int requestedTotal = resolveTotalSeats(request);
		if (requestedTotal > 0) {
			int diff = requestedTotal - event.getTotalSeats();
			event.setTotalSeats(requestedTotal);
			event.setAvailableSeats(Math.max(0, Math.min(requestedTotal, event.getAvailableSeats() + diff)));
		}

		if (request.getAvailableSeats() != null) {
			int clamped = Math.max(0, Math.min(event.getTotalSeats(), request.getAvailableSeats()));
			event.setAvailableSeats(clamped);
		}

		return dtoMapper.toEventResponse(eventRepository.save(event), "Event updated successfully");
	}

	@Override
	@Transactional
	public void deleteEvent(Long id) {
		Event event = eventRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Event not found with id: " + id));

		if (SecurityUtils.isEventManager()) {
			Long authManagerId = SecurityUtils.getCurrentUserId();
			if (event.getEventManager() == null || !event.getEventManager().getId().equals(authManagerId)) {
				throw new UnauthorizedException("Unauthorized: You cannot delete an event created by another Event Manager.");
			}
		}

		if (bookingRepository.existsByEventId(id)) {
			throw new IllegalArgumentException("Cannot delete event because bookings already exist.");
		}

		eventRepository.delete(event);
	}

	private EventManager validateEventManagerAndOrganizer(Long managerId, String eventBy) {
		if (managerId == null) {
			throw new IllegalArgumentException("Event Manager ID is required");
		}
		if (eventBy == null || eventBy.trim().isEmpty()) {
			throw new IllegalArgumentException("Event organizer (eventBy) is required");
		}
		return eventManagerRepository.findById(managerId)
				.orElseThrow(() -> new ResourceNotFoundException("Event Manager not found with ID: " + managerId));
	}

	private String resolveEventBy(EventManager manager, String fallbackEventBy) {
		return (manager.getOrganization() != null && !manager.getOrganization().isBlank())
				? manager.getOrganization().trim()
				: fallbackEventBy.trim();
	}

	private int resolveTotalSeats(EventRequest request) {
		if (request.getTotalSeats() != null && request.getTotalSeats() > 0) {
			return request.getTotalSeats();
		}
		if (request.getQuantity() != null && request.getQuantity() > 0) {
			return request.getQuantity();
		}
		return 0;
	}
}
