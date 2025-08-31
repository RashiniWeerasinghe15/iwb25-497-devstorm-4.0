// The backend URL is now hardcoded. For a real application, use environment variables.
const API_URL = 'http://localhost:8080/api';

/**
 * A centralized API service class to handle all HTTP requests.
 */
class ApiService {
  async request(endpoint, options = {}) {
    const url = `${API_URL}${endpoint}`;
    
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    const token = localStorage.getItem('auth_token');
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const config = { ...options, headers };

    try {
      const response = await fetch(url, config);
      
      if (response.status === 204) return null;

      const responseText = await response.text();
      const data = responseText ? JSON.parse(responseText) : {};

      if (!response.ok) {
        throw new Error(data.message || data.error_description || data.msg || `Request failed with status ${response.status}`);
      }
      
      return data;
    } catch (error) {
      console.error('API Service Error:', error.message);
      throw error;
    }
  }

  // =====================================================
  // AUTHENTICATION METHODS
  // =====================================================

  async login(credentials) {
    const response = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    if (response?.access_token) {
        localStorage.setItem('auth_token', response.access_token);
    }
    return response;
  }

  async register(userData) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async logout() {
    await this.request('/auth/logout', { method: 'POST' });
  }

  // =====================================================
  // PROFILE METHODS
  // =====================================================

  async getProfile(userId) {
    const profiles = await this.request(`/profiles/${userId}`);
    return profiles?.[0] || null;
  }

  async updateProfile(userId, profileData) {
    // FIX: Using PATCH for partial updates, which is more conventional.
    return this.request(`/profiles/${userId}`, {
      method: 'PATCH',
      body: JSON.stringify(profileData),
    });
  }
}

const apiService = new ApiService();
export default apiService;