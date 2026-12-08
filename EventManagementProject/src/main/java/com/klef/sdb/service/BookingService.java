package com.klef.sdb.service;

import java.util.List;

import com.klef.sdb.dto.BookingRequest;
import com.klef.sdb.dto.BookingResponse;

public interface BookingService {
	BookingResponse saveBooking(BookingRequest request);
	List<BookingResponse> getAllBookings();
	BookingResponse getBookingById(Long id);
	BookingResponse updateBooking(Long id, BookingRequest request);
	void deleteBooking(Long id);
	List<BookingResponse> getBookingsByUserId(Long userId);
	List<BookingResponse> getBookingsByEventId(Long eventId);
}
