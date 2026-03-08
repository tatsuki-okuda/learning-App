'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { apiClient, handleApiError } from '@/api/client';
import { ActionResponse, User } from '@/types';

// Assuming the response structure from Laravel /api/login is:
// { user: User, token: string }
interface LoginResponse {
  user: User;
  token: string;
}

export async function loginAction(formData: FormData): Promise<ActionResponse<User>> {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { success: false, error: 'Email and password are required.' };
  }

  try {
    const res = await apiClient.post<LoginResponse>('/login', { email, password });

    // Set the token securely in HTTP Only cookie
    const cookieStore = await cookies();
    cookieStore.set('api_token', res.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      // Set an appropriate max age (e.g. 30 days)
      maxAge: 60 * 60 * 24 * 30,
    });

    return { success: true, data: res.user };
  } catch (error: unknown) {
    return { success: false, error: handleApiError(error) };
  }
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function logoutAction(_formData?: FormData): Promise<void> {
  try {
    // Attempt to notify the backend to revoke the token
    await apiClient.post<{ message: string }>('/logout', {});
  } catch {
    console.error('Logout API failed, continuing to delete local cookie.');
  } finally {
    // Unconditionally clear the local cookie
    const cookieStore = await cookies();
    cookieStore.delete('api_token');
  }

  redirect('/login');
}

export async function checkAuthAction(): Promise<ActionResponse<User | null>> {
  const cookieStore = await cookies();
  const token = cookieStore.get('api_token')?.value;

  if (!token) {
    return { success: true, data: null };
  }

  try {
    // Verify token validity and fetch latest user info
    const user = await apiClient.get<User>('/user');
    return { success: true, data: user };
  } catch {
    // If unauthorized, token is invalid. Clear the cookie.
    const cookieStore = await cookies();
    cookieStore.delete('api_token');
    return { success: true, data: null }; // Returning success: true, data: null means valid completion of check (unauthenticated)
  }
}
