import { useAuthStore } from '../stores/auth';
import { useApi } from './useApi';

export const useAuth = () => {
  const nuxtApp = useNuxtApp();
  const authStore = useAuthStore(nuxtApp.$pinia as any);
  const api = useApi();

  const login = async (credentials: { email: string; password: string }) => {
    try {
      const response = await api.post('/auth/login', credentials);
      if (response.success && response.data) {
        const { token, refreshToken, user } = response.data;
        authStore.setAuth(token, refreshToken, user);
        return { success: true };
      }
      return { success: false, message: response.message };
    } catch (error: any) {
      return { success: false, message: error.message || 'Login failed' };
    }
  };

  const logout = () => {
    authStore.clearAuth();
    navigateTo('/login');
  };

  return {
    login,
    logout,
    user: computed(() => authStore.user),
    token: computed(() => authStore.token),
    isAuthenticated: computed(() => authStore.isAuthenticated),
    userRole: computed(() => authStore.userRole),
    isAdmin: computed(() => authStore.isAdmin),
    isManager: computed(() => authStore.isManager),
    isKasir: computed(() => authStore.isKasir),
  };
};
