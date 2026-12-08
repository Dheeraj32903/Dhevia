package com.klef.sdb.service;

import java.util.List;

import com.klef.sdb.dto.BookedCustomerResponse;
import com.klef.sdb.dto.EventManagerRequest;
import com.klef.sdb.dto.EventManagerResponse;
import com.klef.sdb.dto.EventResponse;

public interface EventManagerService {
	EventManagerResponse saveEventManager(EventManagerRequest request);

	List<EventManagerResponse> getAllEventManagers();

	EventManagerResponse getEventManagerById(Long id);

	EventManagerResponse updateEventManager(Long id, EventManagerRequest request);

	void deleteEventManager(Long id);

	List<EventResponse> viewEventsByManager(Long managerId);

	List<BookedCustomerResponse> getBookedCustomersByManager(Long managerId);
}
