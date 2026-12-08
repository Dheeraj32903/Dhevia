import apiClient from './apiClient';

export const normalizeBooking = (b) => {
  if (!b) return null;
  const rawDate = b.event?.startDate || b.eventDate || '';
  const dateParts = rawDate.split(' ');
  return {
    ...b,
    id: b.id || b.bookingId,
    bookingId: b.id || b.bookingId,
    eventId: b.event?.id || b.eventId,
    eventTitle: b.event?.name || b.event?.title || b.eventTitle || (b.eventId ? `Event #${b.eventId}` : 'Event no longer available'),
    eventDate: dateParts[0] || rawDate || '',
    eventTime: dateParts[1] || b.eventTime || '',
    eventLocation: b.event?.venue || b.eventLocation || '',
    quantity: b.quantity || 1,
    totalAmount: typeof b.totalAmount === 'number' ? b.totalAmount : parseFloat(b.totalAmount) || 0,
    bookingStatus: (b.status || b.bookingStatus || 'CONFIRMED').toString().toUpperCase(),
    userName: b.userName || b.user?.name || '',
    userEmail: b.userEmail || b.user?.email || '',
    userContact: b.userContact || b.user?.contact || '',
    createdAt: b.createdAt
  };
};

export const bookingService = {
  /**
   * Create a new booking
   * @param {Object} bookingData - { userId, eventId, quantity }
   */
  async createBooking(bookingData) {
    const response = await apiClient.post('/booking/add', bookingData);
    return normalizeBooking(response.data);
  },

  /**
   * Get booking details by ID
   * @param {number|string} id
   */
  async getBookingById(id) {
    const response = await apiClient.get(`/booking/display/${id}`);
    return normalizeBooking(response.data);
  },

  /**
   * Get all bookings made by a specific customer
   * @param {number} userId
   */
  async getBookingsByUser(userId) {
    const response = await apiClient.get(`/booking/displaybyuser?userId=${userId}`);
    const list = Array.isArray(response.data) ? response.data : [];
    return list.map(normalizeBooking);
  },

  /**
   * Get all attendee bookings for a specific event
   * @param {number} eventId
   */
  async getBookingsByEvent(eventId) {
    const response = await apiClient.get(`/booking/displaybyevent?eventId=${eventId}`);
    const list = Array.isArray(response.data) ? response.data : [];
    return list.map(normalizeBooking);
  },

  /**
   * Cancel a booking by ID
   * @param {number} bookingId
   */
  async cancelBooking(bookingId) {
    const response = await apiClient.delete(`/booking/delete/${bookingId}`);
    return response.data;
  },

  /**
   * Get all bookings (System-wide for Admin)
   */
  async getAllBookings() {
    const response = await apiClient.get('/booking/displayall');
    const list = Array.isArray(response.data) ? response.data : [];
    return list.map(normalizeBooking);
  }
};

export default bookingService;
