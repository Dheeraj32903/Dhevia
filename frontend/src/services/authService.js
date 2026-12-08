import apiClient from './apiClient';

export const authService = {
  /**
   * Unified Single Login Endpoint
   * @param {string} username - Email or username
   * @param {string} password - User password
   * @returns {Promise<Object>} LoginResponse DTO
   */
  async login(username, password) {
    const response = await apiClient.post('/auth/login', {
      username: username.trim(),
      password
    });
    return response.data;
  },

  /**
   * Google Customer OAuth Login
   * @param {Object|string} credential - Google OAuth credential token or payload
   * @returns {Promise<Object>} LoginResponse DTO with JWT
   */
  async googleLogin(credential) {
    const payload = typeof credential === 'string' ? { credential } : credential;
    const response = await apiClient.post('/auth/google', payload);
    return response.data;
  },

  /**
   * Customer Registration
   * @param {Object} userData - { name, email, password, contact, address }
   */
  async registerCustomer(userData) {
    const response = await apiClient.post('/user/add', userData);
    return response.data;
  }
};

export default authService;
