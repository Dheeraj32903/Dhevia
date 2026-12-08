import apiClient from './apiClient';
import { normalizeBooking } from './bookingService';
import { normalizeEvent } from './eventService';

export const adminService = {
  // Platform Overview Statistics & Recent Activity (Database-level Aggregation)
  async getPlatformStatistics() {
    const response = await apiClient.get('/admin/statistics');
    return response.data;
  },

  async getRecentBookings(limit = 5) {
    const response = await apiClient.get('/admin/recent-bookings', { params: { limit } });
    const list = Array.isArray(response.data) ? response.data : [];
    return list.map(normalizeBooking);
  },

  // Customer Management
  async getAllCustomers() {
    const response = await apiClient.get('/admin/users');
    return Array.isArray(response.data) ? response.data : [];
  },

  async getCustomerById(id) {
    const response = await apiClient.get(`/admin/users/${id}`);
    return response.data;
  },

  async getCustomerBookings(userId) {
    const response = await apiClient.get(`/admin/users/${userId}/bookings`);
    const list = Array.isArray(response.data) ? response.data : [];
    return list.map(normalizeBooking);
  },

  async updateUserStatus(userId, status) {
    const response = await apiClient.put(`/admin/users/${userId}/status?status=${encodeURIComponent(status)}`);
    return response.data;
  },

  async deleteCustomer(userId) {
    const response = await apiClient.delete(`/admin/users/${userId}`);
    return response.data;
  },

  // Event Manager Management
  async getAllManagers() {
    const response = await apiClient.get('/admin/manager/displayall');
    return Array.isArray(response.data) ? response.data : [];
  },

  async getManagerById(id) {
    const response = await apiClient.get(`/admin/manager/display/${id}`);
    return response.data;
  },

  async addManager(managerData) {
    const response = await apiClient.post('/admin/manager/add', managerData);
    return response.data;
  },

  async updateManager(id, managerData) {
    const response = await apiClient.put(`/admin/manager/update/${id}`, managerData);
    return response.data;
  },

  async deleteManager(id) {
    const response = await apiClient.delete(`/admin/manager/delete/${id}`);
    return response.data;
  },

  // Event Management
  async getAllEvents() {
    const response = await apiClient.get('/admin/event/displayall');
    const list = Array.isArray(response.data) ? response.data : [];
    return list.map(normalizeEvent);
  },

  async getEventById(id) {
    const response = await apiClient.get(`/event/display/${id}`);
    return normalizeEvent(response.data);
  },

  async deleteEvent(id) {
    const response = await apiClient.delete(`/admin/event/delete/${id}`);
    return response.data;
  },

  // Booking Management
  async getAllBookings() {
    const response = await apiClient.get('/booking/displayall');
    const list = Array.isArray(response.data) ? response.data : [];
    return list.map(normalizeBooking);
  },

  async deleteBooking(id) {
    const response = await apiClient.delete(`/booking/delete/${id}`);
    return response.data;
  }
};

export default adminService;
