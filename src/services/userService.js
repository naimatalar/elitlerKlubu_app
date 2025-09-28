import api from './api';

export const userService = {
  // Yakındaki kullanıcıları getir
  async getNearbyUsers(latitude, longitude, radiusKm = 30, eliteLevel = null, page = 1, pageSize = 20) {
    try {
      const params = {
        latitude,
        longitude,
        radiusKm,
        page,
        pageSize,
      };
      
      if (eliteLevel !== null) {
        params.eliteLevel = eliteLevel;
      }

      const response = await api.get('/users/nearby', { params });
      
      return {
        success: true,
        data: response.data,
      };
    } catch (error) {
      console.error('Get nearby users error:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Yakındaki kullanıcılar alınamadı',
      };
    }
  },

  // Kullanıcı detaylarını getir
  async getUserById(userId) {
    try {
      const response = await api.get(`/users/${userId}`);
      
      return {
        success: true,
        data: response.data,
      };
    } catch (error) {
      console.error('Get user by id error:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Kullanıcı bilgileri alınamadı',
      };
    }
  },

  // Konum güncelle
  async updateLocation(latitude, longitude) {
    try {
      const response = await api.put('/users/location', {
        latitude,
        longitude,
      });
      
      return {
        success: true,
        data: response.data,
      };
    } catch (error) {
      console.error('Update location error:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Konum güncellenemedi',
      };
    }
  },

  // Elit seviyeye göre kullanıcıları getir
  async getUsersByEliteLevel(eliteLevel, page = 1, pageSize = 20) {
    try {
      const response = await api.get(`/users/elite/${eliteLevel}`, {
        params: { page, pageSize },
      });
      
      return {
        success: true,
        data: response.data,
      };
    } catch (error) {
      console.error('Get users by elite level error:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Kullanıcılar alınamadı',
      };
    }
  },
};
