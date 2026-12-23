import axios, {
  AxiosError,
  InternalAxiosRequestConfig,
} from "axios";

import { tokenStore } from "./token-store";
import { API_ENDPOINTS } from "./endpoints";

interface RetryConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request Interceptor
api.interceptors.request.use(
  (config) => {
    const token = tokenStore.getAccessToken();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// Shared refresh promise
let refreshPromise: Promise<string> | null = null;

export function refreshAccessToken(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = api
      .post<{ accessToken: string }>(
        API_ENDPOINTS.AUTH.REFRESH,
      )
      .then((response) => {
        const newToken = response.data.accessToken;

        tokenStore.setAccessToken(newToken);

        return newToken;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

// Restore session only once during application lifetime
let sessionRestorePromise: Promise<string> | null = null;

export function restoreSession(): Promise<string> {
  if (!sessionRestorePromise) {
    sessionRestorePromise = refreshAccessToken();
  }

  return sessionRestorePromise;
}

// Response Interceptor
api.interceptors.response.use(
  (response) => response,

  async (error: AxiosError) => {
    const originalRequest = error.config as RetryConfig | undefined;

    if (!originalRequest || error.response?.status !== 401) {
      return Promise.reject(error);
    }

    // Never intercept refresh endpoint itself
    if (originalRequest.url === API_ENDPOINTS.AUTH.REFRESH) {
      return Promise.reject(error);
    }

    // Do not retry authentication endpoints
    const authEndpoints = Object.values(API_ENDPOINTS.AUTH);

    if (
      authEndpoints.includes(
        originalRequest.url as typeof authEndpoints[number],
      )
    ) {
      return Promise.reject(error);
    }

    if (originalRequest._retry) {
      tokenStore.clearAccessToken();
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      const newToken = await refreshAccessToken();

      originalRequest.headers.Authorization = `Bearer ${newToken}`;

      return api(originalRequest);
    } catch (refreshError) {
      tokenStore.clearAccessToken();

      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new Event("auth:session-expired"),
        );
      }

      return Promise.reject(refreshError);
    }
  },
);