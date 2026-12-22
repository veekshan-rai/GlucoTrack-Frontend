import api from './api.js';

export const reportService = {
  async getDaily(date) {
    const response = await api.get('/reports/daily', {
      params: { date },
    });
    return response.data;
  },

  async getMonthToDate(date) {
    const response = await api.get('/reports/month-to-date', {
      params: { date },
    });
    return response.data;
  },

  async getPreviousMonth(date) {
    const response = await api.get('/reports/previous-month', {
      params: date ? { date } : undefined,
    });
    return response.data;
  },
};
