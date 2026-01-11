import type {
  AuthResponse,
  RequestOtpRequest,
  VerifyOtpRequest,
} from '@/types';

import { apiClient } from './client';

export const authApi = {
  requestOtp: (data: RequestOtpRequest) =>
    apiClient.post<{ message: string }>('/auth/request-otp', data),

  verifyOtp: (data: VerifyOtpRequest) =>
    apiClient.post<AuthResponse>('/auth/verify-otp', data),
};
