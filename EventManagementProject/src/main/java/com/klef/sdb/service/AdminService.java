package com.klef.sdb.service;

import java.util.List;

import com.klef.sdb.dto.AdminStatisticsResponse;
import com.klef.sdb.dto.BookingResponse;
import com.klef.sdb.dto.EventManagerRequest;
import com.klef.sdb.dto.EventManagerResponse;
import com.klef.sdb.dto.EventResponse;
import com.klef.sdb.dto.UserResponse;

public interface AdminService {

	// Event Managers
	EventManagerResponse addEventManager(EventManagerRequest request);

	List<EventManagerResponse> viewAllEventManagers();

	EventManagerResponse viewEventManagerById(Long id);

	EventManagerResponse updateEventManager(Long id, EventManagerRequest request);

	void deleteEventManager(Long id);

	// Customers / Users
	List<UserResponse> viewAllUsers();

	UserResponse viewUserById(Long id);

	List<BookingResponse> viewUserBookings(Long userId);

	UserResponse updateUserStatus(Long id, String status);

	String deleteUser(Long id);

	// Events
	List<EventResponse> viewAllEvents();

	void deleteEvent(Long id);

	// Platform Statistics & Recent Bookings
	AdminStatisticsResponse getPlatformStatistics();

	List<BookingResponse> getRecentBookings(int limit);
}
