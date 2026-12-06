import { useStore } from '../store/auth.store';
import { useEffect } from 'react';

// Hook that provides auth state and login/logout functions
export function useAuth() {
  const {
    accessToken,
    refreshToken,
    user,
    account,
    isAuthenticated,
    isLoading,
    login,
    register,
    logout,
    refreshAuth,
    clearAuth,
    loadInitialState,
  } = useStore();

  // Load state on mount
  useEffect(() => {
    loadInitialState();
  }, []);

  return {
    // State
    accessToken,
    refreshToken,
    user,
    account,
    isAuthenticated,
    isLoading,

    // Actions
    login,
    register,
    logout,
    refreshAuth,
    clearAuth,
  };
}