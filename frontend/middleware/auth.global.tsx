import { useAuthStore } from '../stores/auth';

export default defineNuxtRouteMiddleware((to) => {
  const nuxtApp = useNuxtApp();
  const pinia = nuxtApp.$pinia;
  if (!pinia) {
    return;
  }
  const authStore = useAuthStore(pinia as any);
  
  // Initialize from localStorage on client side
  if (process.client) {
    authStore.initializeAuth();
  }

  const publicRoutes = ['/login'];
  const isPublicRoute = publicRoutes.includes(to.path);

  if (!authStore.token && !isPublicRoute) {
    return navigateTo('/login');
  }

  if (authStore.token && isPublicRoute) {
    return navigateTo('/dashboard');
  }
});
