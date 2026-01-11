'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { voteApi } from '@/lib/api/vote';

export function useVoteCandidates(groupId: string) {
  return useQuery({
    queryKey: ['votes', 'candidates', groupId],
    queryFn: () => voteApi.getCandidates(groupId),
    enabled: !!groupId,
  });
}

export function useVote(groupId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bookId: string) => voteApi.vote({ groupId, bookId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['votes', 'candidates', groupId] });
    },
  });
}

export function useUnvote(groupId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bookId: string) => voteApi.unvote(groupId, bookId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['votes', 'candidates', groupId] });
    },
  });
}

export function useAddCandidate(groupId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bookId: string) => voteApi.addCandidate(groupId, bookId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['votes', 'candidates', groupId] });
    },
  });
}
