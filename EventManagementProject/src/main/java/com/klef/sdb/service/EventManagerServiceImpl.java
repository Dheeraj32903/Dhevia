package com.klef.sdb.service;

import java.util.List;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.klef.sdb.dto.BookedCustomerResponse;
import com.klef.sdb.dto.EventManagerRequest;
import com.klef.sdb.dto.EventManagerResponse;
import com.klef.sdb.dto.EventResponse;
import com.klef.sdb.entity.Booking;
import com.klef.sdb.entity.Event;
import com.klef.sdb.entity.EventManager;
import com.klef.sdb.entity.User;
import com.klef.sdb.exception.ResourceNotFoundException;
import com.klef.sdb.mapper.DtoMapper;
import com.klef.sdb.repository.BookingRepository;
import com.klef.sdb.repository.EventManagerRepository;
import com.klef.sdb.repository.EventRepository;
import com.klef.sdb.security.SecurityUtils;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class EventManagerServiceImpl implements EventManagerService {

	private final EventManagerRepository eventManagerRepository;
	private final EventRepository eventRepository;
	private final BookingRepository bookingRepository;
	private final PasswordEncoder passwordEncoder;
	private final DtoMapper dtoMapper;

	@Override
	public EventManagerResponse saveEventManager(EventManagerRequest request) {
		if (eventManagerRepository.existsByEmail(request.getEmail())) {
			throw new IllegalArgumentException("Event Manager with email already exists: " + request.getEmail());
		}

		EventManager manager = EventManager.builder()
				.name(request.getName())
				.email(request.getEmail())
				.password(passwordEncoder.encode(request.getPassword()))
				.contact(request.getContact())
				.organization(request.getOrganization())
				.build();

		return dtoMapper.toEventManagerResponse(eventManagerRepository.save(manager));
	}

	@Override
	public List<EventManagerResponse> getAllEventManagers() {
		return eventManagerRepository.findAll()
				.stream()
				.map(dtoMapper::toEventManagerResponse)
				.toList();
	}

	@Override
	public EventManagerResponse getEventManagerById(Long id) {
		if (SecurityUtils.isEventManager()) {
			SecurityUtils.checkManagerOwnership(id);
		}
		EventManager manager = eventManagerRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Event Manager not found with ID: " + id));
		return dtoMapper.toEventManagerResponse(manager);
	}

	@Override
	public EventManagerResponse updateEventManager(Long id, EventManagerRequest request) {
		if (SecurityUtils.isEventManager()) {
			SecurityUtils.checkManagerOwnership(id);
		}
		EventManager manager = eventManagerRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Event Manager not found with ID: " + id));

		manager.setName(request.getName());
		manager.setEmail(request.getEmail());
		if (request.getPassword() != null && !request.getPassword().isBlank()) {
			manager.setPassword(passwordEncoder.encode(request.getPassword()));
		}
		manager.setContact(request.getContact());
		if (request.getOrganization() != null && !request.getOrganization().isBlank()) {
			manager.setOrganization(request.getOrganization());
		}

		return dtoMapper.toEventManagerResponse(eventManagerRepository.save(manager));
	}

	@Override
	public void deleteEventManager(Long id) {
		EventManager manager = eventManagerRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Event Manager not found with ID: " + id));
		eventManagerRepository.delete(manager);
	}

	@Override
	public List<EventResponse> viewEventsByManager(Long managerId) {
		if (SecurityUtils.isEventManager()) {
			SecurityUtils.checkManagerOwnership(managerId);
		}

		eventManagerRepository.findById(managerId)
				.orElseThrow(() -> new ResourceNotFoundException("Event Manager not found with ID: " + managerId));

		return eventRepository.findByEventManagerId(managerId)
				.stream()
				.map(dtoMapper::toEventResponse)
				.toList();
	}

	@Override
	public List<BookedCustomerResponse> getBookedCustomersByManager(Long managerId) {
		if (SecurityUtils.isEventManager()) {
			SecurityUtils.checkManagerOwnership(managerId);
		}

		eventManagerRepository.findById(managerId)
				.orElseThrow(() -> new ResourceNotFoundException("Event Manager not found with ID: " + managerId));

		List<Event> managerEvents = eventRepository.findByEventManagerId(managerId);
		if (managerEvents.isEmpty()) {
			return List.of();
		}

		List<Long> eventIds = managerEvents.stream().map(Event::getId).toList();
		List<Booking> bookings = bookingRepository.findByEventIdIn(eventIds);

		return bookings.stream().map(b -> {
			User customer = b.getUser();
			Event event = b.getEvent();

			return BookedCustomerResponse.builder()
					.bookingId(b.getId())
					.eventId(b.getEventId())
					.eventName(event != null ? event.getName() : "Event #" + b.getEventId())
					.customerId(b.getUserId())
					.customerName(customer != null ? customer.getName() : "Customer #" + b.getUserId())
					.customerEmail(customer != null ? customer.getEmail() : "N/A")
					.customerContact(customer != null ? customer.getContact() : "N/A")
					.ticketsBooked(b.getQuantity())
					.totalAmount(b.getTotalAmount())
					.status(b.getStatus() != null ? b.getStatus().name() : null)
					.bookedAt(b.getCreatedAt())
					.build();
		}).toList();
	}
}
