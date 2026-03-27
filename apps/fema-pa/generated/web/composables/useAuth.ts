// Generated: composables/useAuth.ts
// This is a STUB implementation for development.
// Override this file in custom/web/composables/useAuth.ts

import { ref, computed } from 'vue';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  roles: string[];
}

export function useAuth() {
  // Development stub - provides mock user
  const user = ref<AuthUser | null>({
    id: 'dev-user-uuid',
    name: 'Dev User',
    email: 'dev@example.com',
    roles: ['admin'],
  });

  const token = ref<string | null>('dev-token');

  const login = async (credentials: { email: string; password: string }) => {
    // TODO: Implement in custom/web/composables/useAuth.ts
    console.warn('Using stub auth - implement in custom/web/composables/useAuth.ts');
    return user.value;
  };

  const logout = async () => {
    // TODO: Implement in custom/web/composables/useAuth.ts
    user.value = null;
    token.value = null;
  };

  const isAuthenticated = computed(() => !!user.value);

  return {
    user,
    token,
    login,
    logout,
    isAuthenticated,
  };
}
