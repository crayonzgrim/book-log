'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

import { postApi, type CreatePostRequest, type UpdatePostRequest } from '@/lib/api/post';

export function useGroupPosts(groupId: string) {
  return useQuery({
    queryKey: ['posts', 'group', groupId],
    queryFn: () => postApi.getByGroup(groupId),
    enabled: !!groupId,
  });
}

export function usePost(id: string) {
  return useQuery({
    queryKey: ['posts', id],
    queryFn: () => postApi.getById(id),
    enabled: !!id,
  });
}

export function useMyPosts() {
  return useQuery({
    queryKey: ['posts', 'my'],
    queryFn: () => postApi.getMyPosts(),
  });
}

export function useCreatePost() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreatePostRequest) => postApi.create(data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      router.push(`/groups/${variables.groupId}?tab=posts`);
    },
  });
}

export function useUpdatePost(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdatePostRequest) => postApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });
}

export function useDeletePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => postApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });
}
