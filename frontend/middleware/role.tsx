import { useAuthStore } from '../stores/auth';
import type { UserRole } from '../types';

export default defineNuxtRouteMiddleware((to) => {
  const nuxtApp = useNuxtApp();
  const pinia = nuxtApp.$pinia;
  if (!pinia) {
    return;
  }
  const authStore = useAuthStore(pinia as any);
  
  const allowedRoles = to.meta.allowedRoles as UserRole[];
  
  if (!allowedRoles) {
    return;
  }

  if (!authStore.user || !allowedRoles.includes(authStore.user.role)) {
    // Redirect to dashboard or home if user role is not authorized for this route
    return navigateTo('/dashboard');
  }
});
