import api from './api.js';

export const readingService = {
  async getAll() {
    const response = await api.get('/readings');
    return response.data;
  },

  async getById(id) {
    const response = await api.get(`/readings/${id}`);
    return response.data;
  },

  async create({ reading_date, time_slot, glucose_value }) {
    const response = await api.post('/readings', {
      reading_date,
      time_slot,
      glucose_value,
    });
    return response.data;
  },

  async update(id, { reading_date, time_slot, glucose_value }) {
    const response = await api.put(`/readings/${id}`, {
      reading_date,
      time_slot,
      glucose_value,
    });
    return response.data;
  },

  async remove(id) {
    const response = await api.delete(`/readings/${id}`);
    return response.data;
  },
};
