import api from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const authService = {
  // Login
  async login(email, password) {
    try {
      const response = await api.post('/auth/login', {
        email,
        password,
      });

      if (response.data && response.data.token) {
        // Token ve kullanıcı bilgilerini kaydet
        await AsyncStorage.setItem('user_token', response.data.token);
        await AsyncStorage.setItem('user_data', JSON.stringify(response.data.user || response.data));
        
        return {
          success: true,
          data: response.data,
        };
      } else {
        return {
          success: false,
          error: 'Token alınamadı',
        };
      }
    } catch (error) {
      console.error('Login error:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Giriş başarısız',
      };
    }
  },

  // Register
  async register(userData) {
    try {
      const response = await api.post('/auth/register', userData);
      
      if (response.data && response.data.token) {
        await AsyncStorage.setItem('user_token', response.data.token);
        await AsyncStorage.setItem('user_data', JSON.stringify(response.data.user || response.data));
        
        return {
          success: true,
          data: response.data,
        };
      } else {
        return {
          success: false,
          error: 'Kayıt başarısız',
        };
      }
    } catch (error) {
      console.error('Register error:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Kayıt başarısız',
      };
    }
  },

  // Logout
  async logout() {
    try {
      await AsyncStorage.removeItem('user_token');
      await AsyncStorage.removeItem('user_data');
      return { success: true };
    } catch (error) {
      console.error('Logout error:', error);
      return { success: false, error: 'Çıkış yapılamadı' };
    }
  },

  // Get current user
  async getCurrentUser() {
    try {
      const userData = await AsyncStorage.getItem('user_data');
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Get current user error:', error);
      return null;
    }
  },

  // Check if user is logged in
  async isLoggedIn() {
    try {
      const token = await AsyncStorage.getItem('user_token');
      return !!token;
    } catch (error) {
      console.error('Check login error:', error);
      return false;
    }
  },

  // Get profile
  async getProfile() {
    try {
      const response = await api.get('/auth/profile');
      return {
        success: true,
        data: response.data,
      };
    } catch (error) {
      console.error('Get profile error:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Profil bilgileri alınamadı',
      };
    }
  },
};
