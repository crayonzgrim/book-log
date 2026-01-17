'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { userApi, type UserCreateRequest } from '@/lib/api/user';

// Query Keys
export const userKeys = {
  all: ['users'] as const,
  detail: (id: string) => [...userKeys.all, 'detail', id] as const,
  byEmail: (email: string) => [...userKeys.all, 'email', email] as const,
};

// ID로 사용자 조회
export function useUser(id: string) {
  return useQuery({
    queryKey: userKeys.detail(id),
    queryFn: () => userApi.getById(id),
    enabled: !!id,
  });
}

// 이메일로 사용자 조회
export function useUserByEmail(email: string) {
  return useQuery({
    queryKey: userKeys.byEmail(email),
    queryFn: () => userApi.getByEmail(email),
    enabled: !!email,
  });
}

// 사용자 생성
export function useCreateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UserCreateRequest) => userApi.create(data),
    onSuccess: (newUser) => {
      // 캐시에 새 사용자 추가
      queryClient.setQueryData(userKeys.detail(newUser.id), newUser);
      queryClient.setQueryData(userKeys.byEmail(newUser.email), newUser);
    },
  });
}

// 사용자 삭제
export function useDeleteUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => userApi.delete(id),
    onSuccess: (_, id) => {
      // 캐시에서 사용자 제거
      queryClient.removeQueries({ queryKey: userKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: userKeys.all });
    },
  });
}
