import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';

// API base URL - configured via environment variable
const baseURL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api/v1';

const axiosInstance: AxiosInstance = axios.create({
  baseURL,
  timeout: 30_000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach auth token
axiosInstance.interceptors.request.use(
  async (config) => {
    if (typeof window === 'undefined') {
      // Running on native/mobile - get token from secure store
      try {
        const secureStore = await import('expo-secure-store');
        const accessToken = await secureStore.getItemAsync('access_token');
        if (accessToken) {
          config.headers.Authorization = `Bearer ${accessToken}`;
        }
      } catch (err) {
        console.warn('Could not read access token from secure store', err);
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle token refresh on 401
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: any) => void;
}> = [];

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalConfig = error.config;

    if (!originalConfig || originalConfig.url?.includes('/auth/refresh') || error.status !== 401) {
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise<string>((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      })
        .then(token => {
          originalConfig.headers!.Authorization = `Bearer ${token}`;
          return axiosInstance(originalConfig);
        })
        .catch(err => Promise.reject(err));
    }

    isRefreshing = true;

    try {
      // Import expo-secure-store dynamically to avoid hoisting issues
      const secureStore = await import('expo-secure-store');
      const refreshToken = await secureStore.getItemAsync('refresh_token');

      if (!refreshToken) {
        isRefreshing = false;
        return Promise.reject(error);
      }

      const response = await axiosInstance.post<
        { access_token: string; refresh_token: string }
      >(`${baseURL}/api/v1/auth/refresh`, {
        refresh_token: refreshToken,
      });

      const { access_token, refresh_token } = response.data;

      // Save new tokens
      secureStore.setItemAsync('access_token', access_token);
      secureStore.setItemAsync('refresh_token', refresh_token);

      // Update original request header with new token
      originalConfig.headers!.Authorization = `Bearer ${access_token}`;

      // Retry original request
      isRefreshing = false;
      return axiosInstance(originalConfig);
    } catch (err) {
      isRefreshing = false;
      // Clear tokens and redirect to login
      try {
        const secureStore = await import('expo-secure-store');
        await secureStore.deleteItemAsync('access_token');
        await secureStore.deleteItemAsync('refresh_token');
      } catch (deleteErr) {
        // Ignore cleanup errors
      }
      return Promise.reject(err);
    } finally {
      // Process all queued requests
      while (failedQueue.length > 0) {
        const { resolve, reject } = failedQueue.shift()!;
        try {
          resolve(''); // Will trigger 401 and login flow
        } catch (e) {
          reject(e);
        }
      }
    }
  }
);

export default axiosInstance;

// Helper types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PaginatedApiResponse<T> {
  data: T[];
  page: number;
  limit: number;
  total_count: number;
}