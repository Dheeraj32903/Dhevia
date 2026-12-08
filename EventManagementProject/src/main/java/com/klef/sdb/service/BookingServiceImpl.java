package com.klef.sdb.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import com.klef.sdb.dto.BookingRequest;
import com.klef.sdb.dto.BookingResponse;
import com.klef.sdb.entity.Booking;
import com.klef.sdb.entity.BookingStatus;
import com.klef.sdb.entity.Event;
import com.klef.sdb.entity.User;
import com.klef.sdb.exception.ResourceNotFoundException;
import com.klef.sdb.mapper.DtoMapper;
import com.klef.sdb.repository.BookingRepository;
import com.klef.sdb.repository.EventRepository;
import com.klef.sdb.repository.UserRepository;
import com.klef.sdb.security.SecurityUtils;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
@RequiredArgsConstructor
public class BookingServiceImpl implements BookingService {

	private final BookingRepository bookingRepository;
	private final UserRepository userRepository;
	private final EventRepository eventRepository;
	private final EmailService emailService;
	private final DtoMapper dtoMapper;

	@Override
	@Transactional
	public BookingResponse saveBooking(BookingRequest request) {
		if (request.getQuantity() <= 0) {
			throw new IllegalArgumentException("Booking quantity must be greater than zero");
		}

		// Derive customer identity from authenticated SecurityContext when caller is USER
		Long currentUserId = SecurityUtils.getCurrentUserId();
		if (SecurityUtils.isUser() && currentUserId != null) {
			request.setUserId(currentUserId);
		} else if (request.getUserId() == null) {
			if (currentUserId != null) {
				request.setUserId(currentUserId);
			} else {
				throw new IllegalArgumentException("User ID is required");
			}
		}

		if (request.getEventId() == null) {
			throw new IllegalArgumentException("Event ID is required");
		}

		User user = userRepository.findById(request.getUserId())
				.orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + request.getUserId()));

		// Pessimistic row lock (SELECT ... FOR UPDATE) prevents overselling under concurrent requests
		Event event = eventRepository.findByIdWithLock(request.getEventId())
				.orElseThrow(() -> new ResourceNotFoundException("Event not found with ID: " + request.getEventId()));

		if (event.getAvailableSeats() < request.getQuantity()) {
			throw new IllegalArgumentException("Not enough tickets available. Requested: " + request.getQuantity()
					+ ", Available: " + event.getAvailableSeats());
		}

		Double totalAmount = event.getPrice() * request.getQuantity();
		event.setAvailableSeats(event.getAvailableSeats() - request.getQuantity());
		eventRepository.save(event);

		Booking booking = Booking.builder()
				.user(user)
				.event(event)
				.quantity(request.getQuantity())
				.totalAmount(totalAmount)
				.status(BookingStatus.CONFIRMED)
				.build();

		Booking saved = bookingRepository.save(booking);
		dispatchConfirmationEmailAfterCommit(saved);

		return dtoMapper.toBookingResponse(saved, "Booking created successfully");
	}

	@Override
	public List<BookingResponse> getAllBookings() {
		return bookingRepository.findAllWithDetails()
				.stream()
				.map(dtoMapper::toBookingResponse)
				.toList();
	}

	@Override
	public BookingResponse getBookingById(Long id) {
		Booking booking = bookingRepository.findByIdWithDetails(id)
				.orElseThrow(() -> new ResourceNotFoundException("Booking not found with ID: " + id));

		if (SecurityUtils.isUser() && booking.getUser() != null) {
			SecurityUtils.checkCustomerOwnership(booking.getUser().getId());
		}

		return dtoMapper.toBookingResponse(booking);
	}

	@Override
	@Transactional
	public BookingResponse updateBooking(Long id, BookingRequest request) {
		Booking booking = bookingRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Booking not found with ID: " + id));

		if (SecurityUtils.isUser() && booking.getUser() != null) {
			SecurityUtils.checkCustomerOwnership(booking.getUser().getId());
		}

		if (booking.getStatus() == BookingStatus.CANCELLED) {
			throw new IllegalArgumentException("Cannot update a cancelled booking");
		}
		if (request.getQuantity() <= 0) {
			throw new IllegalArgumentException("Booking quantity must be greater than zero");
		}

		Event event = eventRepository.findByIdWithLock(booking.getEvent().getId())
				.orElseThrow(() -> new ResourceNotFoundException("Event not found with ID: " + booking.getEvent().getId()));

		int diff = request.getQuantity() - booking.getQuantity();
		if (diff > 0) {
			if (event.getAvailableSeats() < diff) {
				throw new IllegalArgumentException("Not enough tickets available to increase booking. Requested additional: "
						+ diff + ", Available: " + event.getAvailableSeats());
			}
			event.setAvailableSeats(event.getAvailableSeats() - diff);
		} else if (diff < 0) {
			event.setAvailableSeats(event.getAvailableSeats() + Math.abs(diff));
		}

		eventRepository.save(event);

		booking.setQuantity(request.getQuantity());
		booking.setTotalAmount(event.getPrice() * request.getQuantity());

		return dtoMapper.toBookingResponse(bookingRepository.save(booking), "Booking updated successfully");
	}

	@Override
	@Transactional
	public void deleteBooking(Long id) {
		Booking booking = bookingRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Booking not found with ID: " + id));

		if (SecurityUtils.isUser() && booking.getUser() != null) {
			SecurityUtils.checkCustomerOwnership(booking.getUser().getId());
		}

		if (booking.getStatus() == BookingStatus.CANCELLED) {
			throw new IllegalArgumentException("Booking is already cancelled. Tickets cannot be restored twice.");
		}

		Event event = eventRepository.findByIdWithLock(booking.getEvent().getId())
				.orElse(booking.getEvent());

		if (event != null) {
			event.setAvailableSeats(event.getAvailableSeats() + booking.getQuantity());
			eventRepository.save(event);
		}

		// Soft-cancel preserves booking history and revenue audit logs
		booking.setStatus(BookingStatus.CANCELLED);
		bookingRepository.save(booking);
	}

	@Override
	public List<BookingResponse> getBookingsByUserId(Long userId) {
		if (SecurityUtils.isUser()) {
			SecurityUtils.checkCustomerOwnership(userId);
		}

		return bookingRepository.findByUserId(userId)
				.stream()
				.map(dtoMapper::toBookingResponse)
				.toList();
	}

	@Override
	public List<BookingResponse> getBookingsByEventId(Long eventId) {
		return bookingRepository.findByEventId(eventId)
				.stream()
				.map(dtoMapper::toBookingResponse)
				.toList();
	}

	private void dispatchConfirmationEmailAfterCommit(Booking booking) {
		if (TransactionSynchronizationManager.isActualTransactionActive()) {
			TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
				@Override
				public void afterCommit() {
					sendEmailSafely(booking);
				}
			});
		} else {
			sendEmailSafely(booking);
		}
	}

	private void sendEmailSafely(Booking booking) {
		try {
			emailService.sendBookingConfirmationEmail(booking);
		} catch (Exception ex) {
			log.error("Failed to trigger confirmation email for booking ID {}: {}",
					booking.getId(), ex.getMessage());
		}
	}
}
