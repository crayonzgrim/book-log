'use client';

import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

import { authApi } from '@/lib/api/auth';
import { useAuthStore } from '@/lib/store/auth-store';
import type { RequestOtpRequest, VerifyOtpRequest } from '@/types';

export function useRequestOtp() {
  return useMutation({
    mutationFn: (data: RequestOtpRequest) => authApi.requestOtp(data),
  });
}

export function useVerifyOtp() {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);

  return useMutation({
    mutationFn: (data: VerifyOtpRequest) => authApi.verifyOtp(data),
    onSuccess: (response) => {
      setAuth(response.user, response.token);
      router.push('/dashboard');
    },
  });
}

export function useLogout() {
  const router = useRouter();
  const logout = useAuthStore((state) => state.logout);

  return () => {
    logout();
    router.push('/login');
  };
}
