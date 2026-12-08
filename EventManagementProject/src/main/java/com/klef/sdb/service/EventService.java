package com.klef.sdb.service;

import java.util.List;

import com.klef.sdb.dto.EventRequest;
import com.klef.sdb.dto.EventResponse;

public interface EventService {
	EventResponse saveEvent(EventRequest request);
	EventResponse updateEvent(Long id, EventRequest request);
	void deleteEvent(Long id);
	List<EventResponse> getAllEvents();
	EventResponse getEventById(Long id);
	List<EventResponse> getEventsByCategory(String category);
	List<EventResponse> getEventsByVenue(String venue);
	List<EventResponse> getEventsByManager(Long managerId);
	List<EventResponse> searchEvents(String name, String category, String venue);
}
