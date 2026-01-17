import type { User } from '@/types';

import { apiClient } from './client';

// Backend API 응답 타입 (UserResponse, UserView)
export interface UserCreateRequest {
  email: string;
}

export interface UserResponse {
  id: string;
  email: string;
  createdAt: string;
}

export const userApi = {
  // 사용자 생성
  create: (data: UserCreateRequest) =>
    apiClient.post<UserResponse>('/user', data),

  // ID로 사용자 조회
  getById: (id: string) => apiClient.get<User>(`/user/${id}`),

  // 이메일로 사용자 조회
  getByEmail: (email: string) =>
    apiClient.get<User>(`/user?email=${encodeURIComponent(email)}`),

  // 사용자 삭제 (Soft Delete)
  delete: (id: string) => apiClient.delete<void>(`/user/${id}`),
};
