import { defineStore } from 'pinia';
import type { User, AuthState, UserRole } from '../types';
import { jwtDecode } from 'jwt-decode';

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    user: null,
    token: null,
    refreshToken: null,
  }),
  
  getters: {
    isAuthenticated: (state) => !!state.token,
    userRole: (state): UserRole | null => state.user?.role || null,
    isAdmin: (state) => state.user?.role === 'ADMIN',
    isManager: (state) => state.user?.role === 'MANAJER',
    isKasir: (state) => state.user?.role === 'KASIR',
  },

  actions: {
    setAuth(token: string, refreshToken: string, user: User) {
      this.token = token;
      this.refreshToken = refreshToken;
      this.user = user;

      if (process.client) {
        localStorage.setItem('token', token);
        localStorage.setItem('refreshToken', refreshToken);
        localStorage.setItem('user', JSON.stringify(user));
      }
    },

    clearAuth() {
      this.token = null;
      this.refreshToken = null;
      this.user = null;

      if (process.client) {
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
      }
    },

    initializeAuth() {
      if (process.client) {
        const token = localStorage.getItem('token');
        const refreshToken = localStorage.getItem('refreshToken');
        const userJson = localStorage.getItem('user');

        if (token && refreshToken && userJson) {
          try {
            // Verify JWT expiry locally
            const decoded = jwtDecode<{ exp: number }>(token);
            const isExpired = decoded.exp * 1000 < Date.now();
            
            if (!isExpired) {
              this.token = token;
              this.refreshToken = refreshToken;
              this.user = JSON.parse(userJson);
            } else {
              this.clearAuth();
            }
          } catch (e) {
            this.clearAuth();
          }
        }
      }
    }
  }
});
