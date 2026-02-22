import { useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { onAuthStateChange } from '../services/auth';

/**
 * Subscribes to Firebase auth state and keeps the Zustand store in sync.
 * Must be called once in the app root (AppNavigator).
 */
export function useAuthListener(): void {
  const setUser = useAuthStore((s) => s.setUser);

  useEffect(() => {
    const unsubscribe = onAuthStateChange((user) => {
      setUser(user);
    });
    return unsubscribe;
  }, [setUser]);
}

/**
 * Convenience hook to read auth state without subscribing to Firebase directly.
 */
export function useAuth() {
  return useAuthStore((s) => ({
    user: s.user,
    isLoading: s.isLoading,
    isAuthenticated: s.isAuthenticated,
  }));
}
