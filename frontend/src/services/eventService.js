import apiClient from './apiClient';

export const normalizeEvent = (event) => {
  if (!event) return null;
  const rawStart = event.startDate || event.date || '';
  const rawEnd = event.endDate || '';
  const startParts = rawStart.split(' ');
  const endParts = rawEnd.split(' ');
  return {
    ...event,
    id: event.id,
    title: event.name || event.title || (event.id ? `Event #${event.id}` : 'Event'),
    name: event.name || event.title || (event.id ? `Event #${event.id}` : 'Event'),
    location: event.venue || event.location || 'Venue TBA',
    venue: event.venue || event.location || 'Venue TBA',
    startDate: rawStart,
    endDate: rawEnd,
    date: startParts[0] || rawStart || '',
    time: startParts[1] || event.time || '',
    endDateOnly: endParts[0] || '',
    endTimeOnly: endParts[1] || '',
    category: event.category || 'General',
    price: typeof event.price === 'number' ? event.price : parseFloat(event.price) || 0,
    availableSeats: event.availableSeats !== undefined ? event.availableSeats : 0,
    totalSeats: event.totalSeats || event.availableSeats || 0,
    organizer: event.eventBy || event.eventManager?.name || 'Organizer',
    organization: event.eventManager?.organization || ''
  };
};

export const eventService = {
  // Public Catalog & Details
  async getAllEvents() {
    const response = await apiClient.get('/event/displayall');
    const data = Array.isArray(response.data) ? response.data : [];
    return data.map(normalizeEvent);
  },

  async getEventById(id) {
    const response = await apiClient.get(`/event/display/${id}`);
    return normalizeEvent(response.data);
  },

  // Manager & Admin Event Management
  async getEventsByManager(managerId) {
    try {
      const response = await apiClient.get(`/event/displaybymanager/${managerId}`);
      const data = Array.isArray(response.data) ? response.data : [];
      return data.map(normalizeEvent);
    } catch {
      const response = await apiClient.get(`/eventmanager/events/${managerId}`);
      const data = Array.isArray(response.data) ? response.data : [];
      return data.map(normalizeEvent);
    }
  },

  async createEvent(eventData) {
    const managerId = eventData.eventManagerId || eventData.managerId || eventData.manager?.id;
    let eventBy = eventData.eventBy || eventData.organization;

    if (managerId) {
      try {
        const mgr = await apiClient.get(`/eventmanager/display/${managerId}`);
        if (mgr.data?.organization && mgr.data.organization.trim()) {
          eventBy = mgr.data.organization.trim();
        } else if (!eventBy && mgr.data?.name) {
          eventBy = mgr.data.name.trim();
        }
      } catch {
        // fallback
      }
    }

    const payload = {
      name: eventData.name || eventData.title,
      description: eventData.description,
      category: eventData.category,
      venue: eventData.venue || eventData.location,
      startDate: eventData.startDate || (eventData.time ? `${eventData.date} ${eventData.time}` : eventData.date),
      endDate: eventData.endDate || (eventData.endTime ? `${eventData.endDate || eventData.date} ${eventData.endTime}` : (eventData.startDate || eventData.date)),
      eventBy: eventBy || 'Event Organizer',
      price: typeof eventData.price === 'number' ? eventData.price : parseFloat(eventData.price),
      totalSeats: parseInt(eventData.totalSeats, 10),
      availableSeats: eventData.availableSeats !== undefined ? parseInt(eventData.availableSeats, 10) : parseInt(eventData.totalSeats, 10),
      eventManagerId: managerId
    };
    const response = await apiClient.post('/event/add', payload);
    return normalizeEvent(response.data);
  },

  async updateEvent(idOrData, maybeData) {
    const id = typeof idOrData === 'object' ? idOrData.id : idOrData;
    const eventData = typeof idOrData === 'object' ? idOrData : maybeData;
    const managerId = eventData.eventManagerId || eventData.managerId || eventData.manager?.id;
    let eventBy = eventData.eventBy || eventData.organization;

    if (managerId) {
      try {
        const mgr = await apiClient.get(`/eventmanager/display/${managerId}`);
        if (mgr.data?.organization && mgr.data.organization.trim()) {
          eventBy = mgr.data.organization.trim();
        } else if (!eventBy && mgr.data?.name) {
          eventBy = mgr.data.name.trim();
        }
      } catch {
        // fallback
      }
    }

    const payload = {
      name: eventData.name || eventData.title,
      description: eventData.description,
      category: eventData.category,
      venue: eventData.venue || eventData.location,
      startDate: eventData.startDate || (eventData.time ? `${eventData.date} ${eventData.time}` : eventData.date),
      endDate: eventData.endDate || (eventData.endTime ? `${eventData.endDate || eventData.date} ${eventData.endTime}` : (eventData.startDate || eventData.date)),
      eventBy: eventBy || 'Event Organizer',
      price: typeof eventData.price === 'number' ? eventData.price : parseFloat(eventData.price),
      totalSeats: parseInt(eventData.totalSeats, 10),
      availableSeats: parseInt(eventData.availableSeats, 10),
      eventManagerId: managerId
    };
    const response = await apiClient.put(`/event/update/${id}`, payload);
    return normalizeEvent(response.data);
  },

  async deleteEvent(eventId) {
    const response = await apiClient.delete(`/event/delete/${eventId}`);
    return response.data;
  },

  // Search & Filter
  async searchEvents(params = {}) {
    const response = await apiClient.get('/event/search', { params });
    const data = Array.isArray(response.data) ? response.data : [];
    return data.map(normalizeEvent);
  }
};

export default eventService;
