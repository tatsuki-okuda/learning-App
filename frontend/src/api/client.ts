import { cookies } from 'next/headers';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost/api';

async function getAuthHeaders(contentTypeBase = true): Promise<HeadersInit> {
  const headers: HeadersInit = {
    Accept: 'application/json',
  };

  if (contentTypeBase) {
    headers['Content-Type'] = 'application/json';
  }

  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('api_token')?.value;
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  } catch {
    // Ignore error if cookies() is called outside of server context (though it shouldn't be now)
  }

  return headers;
}

export function handleApiError(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return 'An unexpected error occurred';
}

export const apiClient = {
  async post<T>(endpoint: string, data: unknown): Promise<T> {
    const headers = await getAuthHeaders();
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.message || 'API request failed');
    }

    // Some endpoints like /logout might return an empty body
    const text = await response.text();
    if (!text) return {} as T;

    const json = JSON.parse(text);
    return (json.data !== undefined ? json.data : json) as T;
  },

  async get<T>(endpoint: string, params?: Record<string, string>): Promise<T> {
    const url = new URL(`${BASE_URL}${endpoint}`);
    if (params) {
      Object.keys(params).forEach((key) => url.searchParams.append(key, params[key]));
    }

    const headers = await getAuthHeaders(false);
    const response = await fetch(url.toString(), {
      method: 'GET',
      headers,
      cache: 'no-store',
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      if (response.status === 401) {
        throw new Error('Unauthorized');
      }
      throw new Error(errorData?.message || 'API request failed');
    }

    const json = await response.json();
    return (json.data !== undefined ? json.data : json) as T;
  },
};
