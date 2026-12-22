/**
 * 공통 API 클라이언트
 */

import { ApiError, NetworkError, UnauthorizedError } from './errors';
import { getOrCreateDeviceId } from '@/shared/lib/deviceId';
import { getSecureItem, setSecureItem } from '@/shared/lib/secureStorage';
import type { UserRole } from '@/shared/types';

const API_BASE_URL = `${process.env.EXPO_PUBLIC_API_URL}/api/v1`;
const AUTH_TOKEN_KEY = 'haemi_auth_token';
const REFRESH_TOKEN_KEY = 'haemi_refresh_token';
const AUTH_ROLE_KEY = 'haemi_auth_role';

if (!process.env.EXPO_PUBLIC_API_URL) {
  console.warn('⚠️ EXPO_PUBLIC_API_URL not set');
}

let cachedToken: string | null = null;
let isRefreshingToken = false;
let refreshTokenPromise: Promise<string | null> | null = null;
let onUnauthorizedCallback: (() => void) | null = null;

export const setOnUnauthorizedCallback = (callback: (() => void) | null) => {
  onUnauthorizedCallback = callback;
};

export const setAuthToken = async (token: string | null) => {
  cachedToken = token;
  await setSecureItem(AUTH_TOKEN_KEY, token);
};

export const getAuthToken = async (): Promise<string | null> => {
  if (cachedToken) return cachedToken;

  const token = await getSecureItem(AUTH_TOKEN_KEY);
  if (token) cachedToken = token;
  return token;
};

export const setRefreshToken = async (token: string | null) => {
  await setSecureItem(REFRESH_TOKEN_KEY, token);
};

export const getRefreshToken = async (): Promise<string | null> => {
  return getSecureItem(REFRESH_TOKEN_KEY);
};

export const setAuthRole = async (role: UserRole | null): Promise<void> => {
  await setSecureItem(AUTH_ROLE_KEY, role);
};

export const getAuthRole = async (): Promise<UserRole | null> => {
  const role = await getSecureItem(AUTH_ROLE_KEY);
  return role === 'ELDER' || role === 'FAMILY' || role === 'INSTITUTION_ADMIN' ? role : null;
};

const refreshAuthToken = async (): Promise<string | null> => {
  if (isRefreshingToken && refreshTokenPromise) {
    return refreshTokenPromise;
  }

  isRefreshingToken = true;
  refreshTokenPromise = (async () => {
    try {
      const refreshToken = await getRefreshToken();
      if (!refreshToken) {
        await setAuthToken(null);
        onUnauthorizedCallback?.();
        return null;
      }

      const url = `${API_BASE_URL}/auth/refresh`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-store, no-cache, max-age=0',
        },
        body: JSON.stringify({ refreshToken, deviceId: await getOrCreateDeviceId() }),
      });

      if (!response.ok) {
        // 토큰이 거절된 경우만 세션을 끝낸다. 서버 오류는 저장된 토큰을 유지하고 다음 요청에서 다시 시도한다.
        if ([400, 401, 403].includes(response.status)) {
          await setAuthToken(null);
          await setRefreshToken(null);
          onUnauthorizedCallback?.();
          return null;
        }
        throw new ApiError(response.status, `HTTP ${response.status}`);
      }

      const data = await response.json();
      if (data.data?.accessToken) {
        const newAccessToken = data.data.accessToken;
        await setAuthToken(newAccessToken);

        if (data.data.refreshToken) {
          await setRefreshToken(data.data.refreshToken);
        }

        return newAccessToken;
      }

      return null;
    } catch (error) {
      if (__DEV__) {
        console.warn('Token refresh failed:', error);
      }
      if (error instanceof ApiError) throw error;
      // 연결이 끊긴 것만으로는 로그아웃하지 않는다
      throw new NetworkError(error instanceof Error ? error.message : 'Token refresh failed');
    } finally {
      isRefreshingToken = false;
      refreshTokenPromise = null;
    }
  })();

  return refreshTokenPromise;
};

interface FetchOptions extends RequestInit {
  skipAuth?: boolean;
  timeout?: number;
}

const getHeaders = async (skipAuth = false): Promise<HeadersInit> => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store, no-cache, max-age=0',
    'Pragma': 'no-cache',
    'X-Content-Type-Options': 'nosniff',
  };

  if (!skipAuth) {
    const token = await getAuthToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  return headers;
};

const handleResponse = async <T>(response: Response, retryRequest?: () => Promise<Response>): Promise<T> => {
  if (response.status === 204) {
    return {} as T;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401 && retryRequest) {
      const newToken = await refreshAuthToken();
      if (newToken) {
        const retryResponse = await retryRequest();
        return handleResponse<T>(retryResponse);
      }

      // 토큰 정리는 갱신이 거절됐을 때 refreshAuthToken이 이미 했다
      throw new UnauthorizedError();
    }

    throw new ApiError(
      response.status,
      data?.error?.message || data?.message || `HTTP ${response.status}`,
      data?.error?.code || data?.code,
      data?.error?.details || data?.details
    );
  }

  return data;
};

const withTimeout = (promise: Promise<Response>, ms: number): Promise<Response> => {
  return Promise.race([
    promise,
    new Promise<Response>((_, reject) =>
      setTimeout(() => reject(new NetworkError('Request timeout')), ms)
    ),
  ]);
};

export async function fetchApi<T>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<T> {
  const { skipAuth = false, timeout = 30000, headers: customHeaders, ...fetchOptions } = options;

  const url = `${API_BASE_URL}${endpoint}`;

  const makeRequest = async (): Promise<Response> => {
    const headers = await getHeaders(skipAuth);
    const mergedHeaders: Record<string, string> = {
      ...(headers as Record<string, string>),
      ...(customHeaders as Record<string, string>),
    };
    // multipart는 boundary가 필요하므로 Content-Type을 런타임이 정하게 둔다
    if (fetchOptions.body instanceof FormData) {
      delete mergedHeaders['Content-Type'];
    }
    return withTimeout(
      fetch(url, {
        ...fetchOptions,
        headers: mergedHeaders,
      }),
      timeout
    );
  };

  try {
    const response = await makeRequest();

    const retryRequest = skipAuth ? undefined : makeRequest;
    return handleResponse<T>(response, retryRequest);
  } catch (error) {
    if (error instanceof ApiError || error instanceof NetworkError) {
      throw error;
    }

    throw new NetworkError(
      error instanceof Error ? error.message : 'Unknown error'
    );
  }
}

export async function get<T>(
  endpoint: string,
  options?: FetchOptions
): Promise<T> {
  return fetchApi<T>(endpoint, { ...options, method: 'GET' });
}

export async function post<T>(
  endpoint: string,
  body?: unknown,
  options?: FetchOptions
): Promise<T> {
  return fetchApi<T>(endpoint, {
    ...options,
    method: 'POST',
    body: body ? JSON.stringify(body) : undefined,
  });
}

export async function patch<T>(
  endpoint: string,
  body?: unknown,
  options?: FetchOptions
): Promise<T> {
  return fetchApi<T>(endpoint, {
    ...options,
    method: 'PATCH',
    body: body ? JSON.stringify(body) : undefined,
  });
}

export async function put<T>(
  endpoint: string,
  body?: unknown,
  options?: FetchOptions
): Promise<T> {
  return fetchApi<T>(endpoint, {
    ...options,
    method: 'PUT',
    body: body ? JSON.stringify(body) : undefined,
  });
}

export async function del<T>(
  endpoint: string,
  options?: FetchOptions
): Promise<T> {
  return fetchApi<T>(endpoint, { ...options, method: 'DELETE' });
}

export const apiClient = {
  get,
  post,
  patch,
  put,
  delete: del,
};
