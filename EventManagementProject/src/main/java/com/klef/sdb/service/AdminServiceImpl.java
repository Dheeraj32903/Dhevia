package com.klef.sdb.service;

import java.util.List;

import org.springframework.data.domain.PageRequest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.klef.sdb.dto.AdminStatisticsResponse;
import com.klef.sdb.dto.BookingResponse;
import com.klef.sdb.dto.EventManagerRequest;
import com.klef.sdb.dto.EventManagerResponse;
import com.klef.sdb.dto.EventResponse;
import com.klef.sdb.dto.UserResponse;
import com.klef.sdb.entity.BookingStatus;
import com.klef.sdb.entity.Event;
import com.klef.sdb.entity.EventManager;
import com.klef.sdb.entity.User;
import com.klef.sdb.exception.ResourceNotFoundException;
import com.klef.sdb.mapper.DtoMapper;
import com.klef.sdb.repository.BookingRepository;
import com.klef.sdb.repository.EventManagerRepository;
import com.klef.sdb.repository.EventRepository;
import com.klef.sdb.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AdminServiceImpl implements AdminService {

	private final EventManagerRepository eventManagerRepository;
	private final UserRepository userRepository;
	private final EventRepository eventRepository;
	private final BookingRepository bookingRepository;
	private final BookingService bookingService;
	private final PasswordEncoder passwordEncoder;
	private final DtoMapper dtoMapper;

	// ==================== 1. Manage Event Managers ====================

	@Override
	public EventManagerResponse addEventManager(EventManagerRequest request) {
		if (eventManagerRepository.existsByEmail(request.getEmail())) {
			throw new IllegalArgumentException("Email already exists: " + request.getEmail());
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
	public List<EventManagerResponse> viewAllEventManagers() {
		return eventManagerRepository.findAll()
				.stream()
				.map(dtoMapper::toEventManagerResponse)
				.toList();
	}

	@Override
	public EventManagerResponse viewEventManagerById(Long id) {
		EventManager manager = eventManagerRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Event Manager not found with ID: " + id));
		return dtoMapper.toEventManagerResponse(manager);
	}

	@Override
	public EventManagerResponse updateEventManager(Long id, EventManagerRequest request) {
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

	// ==================== 2. Manage Users / Customers ====================

	@Override
	public List<UserResponse> viewAllUsers() {
		return userRepository.findByRole("USER")
				.stream()
				.map(dtoMapper::toUserResponse)
				.toList();
	}

	@Override
	public UserResponse viewUserById(Long id) {
		User user = userRepository.findById(id)
				.filter(u -> "USER".equalsIgnoreCase(u.getRole()))
				.orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + id));
		return dtoMapper.toUserResponse(user);
	}

	@Override
	public List<BookingResponse> viewUserBookings(Long userId) {
		userRepository.findById(userId)
				.filter(u -> "USER".equalsIgnoreCase(u.getRole()))
				.orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + userId));
		return bookingService.getBookingsByUserId(userId);
	}

	@Override
	public UserResponse updateUserStatus(Long id, String status) {
		User user = userRepository.findById(id)
				.filter(u -> "USER".equalsIgnoreCase(u.getRole()))
				.orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + id));

		String normalizedStatus = (status != null && status.trim().equalsIgnoreCase("INACTIVE")) ? "INACTIVE" : "ACTIVE";
		user.setStatus(normalizedStatus);
		return dtoMapper.toUserResponse(userRepository.save(user));
	}

	@Override
	public String deleteUser(Long id) {
		User user = userRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + id));

		if (bookingRepository.existsByUserId(id)) {
			user.setStatus("INACTIVE");
			userRepository.save(user);
			return "Customer has existing booking history. Account has been deactivated to preserve records.";
		}

		userRepository.delete(user);
		return "Customer deleted successfully.";
	}

	// ==================== 3. Manage Events ====================

	@Override
	public List<EventResponse> viewAllEvents() {
		return eventRepository.findAllWithManager()
				.stream()
				.map(dtoMapper::toEventResponse)
				.toList();
	}

	@Override
	public void deleteEvent(Long id) {
		Event event = eventRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Event not found with ID: " + id));

		if (bookingRepository.existsByEventId(id)) {
			throw new IllegalArgumentException("Cannot delete event because bookings already exist.");
		}

		eventRepository.delete(event);
	}

	// ==================== 4. Platform Statistics & Recent Bookings ====================

	@Override
	public AdminStatisticsResponse getPlatformStatistics() {
		long totalCustomers = userRepository.countByRole("USER");
		long totalOrganizers = eventManagerRepository.count();
		long totalEvents = eventRepository.count();
		long totalBookings = bookingRepository.count();
		long confirmedBookings = bookingRepository.countByStatus(BookingStatus.CONFIRMED);
		long cancelledBookings = bookingRepository.countByStatus(BookingStatus.CANCELLED);
		Double confirmedRevenue = bookingRepository.sumConfirmedRevenue();

		return AdminStatisticsResponse.builder()
				.totalCustomers(totalCustomers)
				.totalOrganizers(totalOrganizers)
				.totalEvents(totalEvents)
				.totalBookings(totalBookings)
				.confirmedBookings(confirmedBookings)
				.cancelledBookings(cancelledBookings)
				.confirmedRevenue(confirmedRevenue != null ? confirmedRevenue : 0.0)
				.build();
	}

	@Override
	public List<BookingResponse> getRecentBookings(int limit) {
		int safeLimit = Math.max(1, Math.min(limit, 50));
		return bookingRepository.findRecentBookings(PageRequest.of(0, safeLimit))
				.stream()
				.map(dtoMapper::toBookingResponse)
				.toList();
	}
}
