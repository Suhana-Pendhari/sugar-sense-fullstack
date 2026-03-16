import api from './api';

export const userService = {
  async getProfile() {
    const response = await api.get('/user/profile');
    return response.data;
  },

  async updateProfile(profileData) {
    const response = await api.put('/user/profile', profileData);
    return response.data;
  },

  async getPreferences() {
    const response = await api.get('/user/preferences');
    return response.data;
  },

  async updatePreferences(preferences) {
    const response = await api.put('/user/preferences', preferences);
    return response.data;
  },

  async getGoals() {
    const response = await api.get('/user/goals');
    return response.data;
  },

  async setGoals(goals) {
    const response = await api.put('/user/goals', goals);
    return response.data;
  },

  async getProgress() {
    const response = await api.get('/user/progress');
    return response.data;
  },

  async exportData() {
    const response = await api.get('/user/export');
    return response.data;
  },

  async deleteAccount() {
    const response = await api.delete('/user/profile');
    return response.data;
  },
};
