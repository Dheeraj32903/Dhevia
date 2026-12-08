import apiClient from './apiClient';

export const userService = {
  async getUserProfile(id) {
    const response = await apiClient.get(`/user/display/${id}`);
    return response.data;
  },

  async updateUserProfile(idOrData, maybeData) {
    const id = typeof idOrData === 'object' ? idOrData.id : idOrData;
    const userData = typeof idOrData === 'object' ? idOrData : maybeData;
    const response = await apiClient.put(`/user/update/${id}`, userData);
    return response.data;
  },

  async deleteUser(id) {
    const response = await apiClient.delete(`/user/delete/${id}`);
    return response.data;
  }
};

export default userService;
