'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

import { groupApi } from '@/lib/api/group';
import type { CreateGroupRequest, JoinGroupRequest } from '@/types';

export function useMyGroups() {
  return useQuery({
    queryKey: ['groups', 'my'],
    queryFn: () => groupApi.getMyGroups(),
  });
}

export function useGroup(id: string) {
  return useQuery({
    queryKey: ['groups', id],
    queryFn: () => groupApi.getById(id),
    enabled: !!id,
  });
}

export function useCreateGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateGroupRequest) => groupApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups'] });
    },
  });
}

export function useJoinGroup() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: JoinGroupRequest) => groupApi.join(data),
    onSuccess: (group) => {
      queryClient.invalidateQueries({ queryKey: ['groups'] });
      router.push(`/groups/${group.id}`);
    },
  });
}
