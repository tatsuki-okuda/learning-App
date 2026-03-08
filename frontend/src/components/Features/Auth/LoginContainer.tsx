'use client';

import { useRouter } from 'next/navigation';
import React, { useActionState } from 'react';

import { loginAction } from '@/actions/authActions';
import LoginForm from '@/components/Features/Auth/LoginForm';
import { ActionResponse, User } from '@/types';

const initialState: ActionResponse<User> = {
  success: true, // initial state is considered successful (no error)
  data: undefined,
  error: undefined,
};

export default function LoginContainer() {
  const router = useRouter();

  // useActionState handles pending state and returns the action result
  const [state, formAction, isPending] = useActionState(
    async (prevState: ActionResponse<User>, formData: FormData) => {
      const result = await loginAction(formData);

      if (result.success && result.data) {
        // Redirect to home page upon successful login
        router.push('/');
      }

      return result;
    },
    initialState
  );

  return <LoginForm action={formAction} isPending={isPending} error={state.error} />;
}
