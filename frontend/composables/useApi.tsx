import { useAuthStore } from '../stores/auth';

export const useApi = () => {
  const config = useRuntimeConfig();
  const nuxtApp = useNuxtApp();
  const authStore = useAuthStore(nuxtApp.$pinia as any);
  const apiBase = config.public?.apiBase || 'http://localhost:3001/api';

  const request = async <T = any>(
    endpoint: string,
    options: Parameters<typeof $fetch>[1] = {}
  ): Promise<T> => {
    // Inject auth header
    const headers = {
      ...(options.headers as Record<string, string>),
    };

    if (authStore.token) {
      headers['Authorization'] = `Bearer ${authStore.token}`;
    }

    try {
      const url = endpoint.startsWith('http') ? endpoint : `${apiBase}${endpoint}`;
      
      const response = await $fetch<any>(url, {
        ...options,
        headers,
      });

      return response;
    } catch (error: any) {
      // Handle token expiration
      if (error.status === 401 && authStore.refreshToken) {
        try {
          // Attempt token refresh
          const refreshUrl = `${apiBase}/auth/refresh`;
          const refreshRes = await $fetch<{ data: { token: string } }>(refreshUrl, {
            method: 'POST',
            body: { refreshToken: authStore.refreshToken },
          });

          if (refreshRes && refreshRes.data && refreshRes.data.token) {
            // Update token
            authStore.token = refreshRes.data.token;
            if (process.client) {
              localStorage.setItem('token', refreshRes.data.token);
            }

            // Retry original request
            headers['Authorization'] = `Bearer ${refreshRes.data.token}`;
            const url = endpoint.startsWith('http') ? endpoint : `${apiBase}${endpoint}`;
            return await $fetch<T>(url, {
              ...options,
              headers,
            });
          }
        } catch (refreshError) {
          // Refresh failed, logout
          authStore.clearAuth();
          navigateTo('/login');
        }
      }

      // Re-throw formatted error
      throw error.data || { success: false, message: error.message || 'API request failed' };
    }
  };

  return {
    get: <T = any>(endpoint: string, options?: Parameters<typeof $fetch>[1]) =>
      request<T>(endpoint, { ...options, method: 'GET' }),
    
    post: <T = any>(endpoint: string, body?: any, options?: Parameters<typeof $fetch>[1]) =>
      request<T>(endpoint, { ...options, method: 'POST', body }),
    
    put: <T = any>(endpoint: string, body?: any, options?: Parameters<typeof $fetch>[1]) =>
      request<T>(endpoint, { ...options, method: 'PUT', body }),
    
    delete: <T = any>(endpoint: string, options?: Parameters<typeof $fetch>[1]) =>
      request<T>(endpoint, { ...options, method: 'DELETE' }),
  };
};
