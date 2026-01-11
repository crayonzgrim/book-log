'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

import { readingLogApi } from '@/lib/api/reading-log';
import type { CreateReadingLogRequest, UpdateReadingLogRequest } from '@/types';

export function useReadingLog(id: string) {
  return useQuery({
    queryKey: ['reading-logs', id],
    queryFn: () => readingLogApi.getById(id),
    enabled: !!id,
  });
}

export function useMyReadingLogs() {
  return useQuery({
    queryKey: ['reading-logs', 'my'],
    queryFn: () => readingLogApi.getMyLogs(),
  });
}

export function useGroupReadingLogs(groupId: string) {
  return useQuery({
    queryKey: ['reading-logs', 'group', groupId],
    queryFn: () => readingLogApi.getByGroup(groupId),
    enabled: !!groupId,
  });
}

export function useCreateReadingLog() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateReadingLogRequest) => readingLogApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reading-logs'] });
      router.push('/my-books');
    },
  });
}

export function useUpdateReadingLog(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateReadingLogRequest) =>
      readingLogApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reading-logs'] });
    },
  });
}

export function useDeleteReadingLog() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => readingLogApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reading-logs'] });
    },
  });
}

export function useShareToGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ logId, groupId }: { logId: string; groupId: string }) =>
      readingLogApi.shareToGroup(logId, groupId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reading-logs'] });
    },
  });
}
