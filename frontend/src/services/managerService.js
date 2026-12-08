import apiClient from './apiClient';

export const managerService = {
  async getManagerProfile(id) {
    const response = await apiClient.get(`/eventmanager/display/${id}`);
    return response.data;
  },

  async updateManagerProfile(idOrData, maybeData) {
    const id = typeof idOrData === 'object' ? idOrData.id : idOrData;
    const managerData = typeof idOrData === 'object' ? idOrData : maybeData;
    const response = await apiClient.put(`/eventmanager/update/${id}`, managerData);
    return response.data;
  },

  async getBookedCustomers(managerId) {
    const response = await apiClient.get('/eventmanager/displaybookedcustomers', {
      params: { managerId }
    });
    return Array.isArray(response.data) ? response.data : [];
  }
};

export default managerService;
