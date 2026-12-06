import create from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

type User = {
  user_id: string;
  email: string;
  phone_number: string;
  full_name: string;
  kyc_status: 'UNVERIFIED' | 'PENDING' | 'VERIFIED' | 'REJECTED';
  didit_session_id: string | null;
  kyc_updated_at: Date | null;
  refresh_token_hash: string | null;
  created_at: Date;
  updated_at: Date;
};

type Account = {
  account_id: string;
  user_id: string;
  account_number: string;
  account_type: 'SAVINGS' | 'CHECKING';
  currency: string;
  balance: string;
  status: 'ACTIVE' | 'FROZEN' | 'CLOSED';
  created_at: Date;
  updated_at: Date;
};

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: User | null;
  account: Account | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  login: (email: string, password: string) => Promise<void>;
  register: (email: string, phone_number: string, password: string, full_name: string, date_of_birth: string, marketing_opt_in: boolean) => Promise<void>;
  logout: () => Promise<void>;
  refreshAuth: () => Promise<void>;
  loadInitialState: () => Promise<void>;
  clearAuth: () => void;
}

const useAuthStore = create<AuthState>()(
  persist(
    immer(set => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      account: null,
      isAuthenticated: false,
      isLoading: true,

      login: async (email: string, password: string) => {
        set({ isLoading: true });
        try {
          const api = (await import('../api/client')).default;
          const response = await api.post('/api/v1/auth/login', { email, password });
          const { access_token, refresh_token } = response.data;
          set({ accessToken: access_token, refreshToken: refresh_token });
          await useAuthStore.getState().loadUserState();
          set({ isAuthenticated: true, isLoading: false });
        } catch (error: any) {
          throw error;
        } finally {
          set({ isLoading: false });
        }
      },

      register: async (email: string, phone_number: string, password: string, full_name: string, date_of_birth: string, marketing_opt_in: boolean) => {
        set({ isLoading: true });
        try {
          const api = (await import('../api/client')).default;
          const response = await api.post('/api/v1/auth/register', {
            email, phone_number, password, full_name, date_of_birth,
            marketing_opt_in, terms_accepted: true,
          });
          const { access_token, refresh_token } = response.data;
          set({ accessToken: access_token, refreshToken: refresh_token });
          await useAuthStore.getState().loadUserState();
          set({ isAuthenticated: true, isLoading: false });
        } catch (error: any) {
          throw error;
        } finally {
          set({ isLoading: false });
        }
      },

      loadInitialState: async () => {
        try {
          const secureStore = await import('expo-secure-store');
          const storedAccess = await secureStore.getItemAsync('access_token');
          const storedRefresh = await secureStore.getItemAsync('refresh_token');

          if (storedAccess && storedRefresh) {
            set({ accessToken: storedAccess, refreshToken: storedRefresh });
            await useAuthStore.getState().loadUserState();
            set({ isAuthenticated: true });
          }
        } catch (err) {
          console.warn('Could not load auth state from secure store', err);
        } finally {
          set({ isLoading: false });
        }
      },

      loadUserState: async () => {
        if (!useAuthStore.getState().accessToken) return;
        try {
          const api = (await import('../api/client')).default;
          await api.post('/api/v1/auth/refresh', { refresh_token: useAuthStore.getState().refreshToken });
          const meResponse = await api.get('/api/v1/auth/me');
          const user: User = meResponse.data.user;
          const account: Account = meResponse.data.account;
          set({ user, account });
        } catch (error) {
          console.error('Failed to load user state', error);
        }
      },

      logout: async () => {
        set({ isLoading: true });
        try {
          const secureStore = await import('expo-secure-store');
          await secureStore.deleteItemAsync('access_token');
          await secureStore.deleteItemAsync('refresh_token');
          set({
            accessToken: null,
            refreshToken: null,
            user: null,
            account: null,
            isAuthenticated: false,
          });
        } catch (error: any) {
          console.error('Logout error', error);
        } finally {
          set({ isLoading: false });
        }
      },

      refreshAuth: async () => {
        const rToken = useAuthStore.getState().refreshToken;
        if (!rToken) throw new Error('No refresh token available');
        try {
          const api = (await import('../api/client')).default;
          const response = await api.post('/api/v1/auth/refresh', { refresh_token: rToken });
          const { access_token, refresh_token } = response.data;
          set({ accessToken: access_token, refreshToken: refresh_token });
        } catch (error: any) {
          throw error;
        }
      },

      clearAuth: () => set({
        accessToken: null,
        refreshToken: null,
        user: null,
        account: null,
        isAuthenticated: false,
      }),
    })),
    {
      name: 'ite152-auth-storage',
      storage: createJSONStorage<AuthState>({
        getStorage: () => localStorage,
      }),
    }
  )
);

export { useAuthStore };
export const useStore = useAuthStore;
export default useAuthStore;