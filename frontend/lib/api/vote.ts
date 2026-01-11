import type { BookWithVotes, CreateVoteRequest, Vote } from '@/types';

import { apiClient } from './client';

export const voteApi = {
  // 모임의 투표 후보 목록 조회
  getCandidates: (groupId: string) =>
    apiClient.get<BookWithVotes[]>(`/groups/${groupId}/votes/candidates`),

  // 투표하기 (좋아요)
  vote: (data: CreateVoteRequest) =>
    apiClient.post<Vote>(`/groups/${data.groupId}/votes`, data),

  // 투표 취소
  unvote: (groupId: string, bookId: string) =>
    apiClient.delete(`/groups/${groupId}/votes/${bookId}`),

  // 후보 책 추가
  addCandidate: (groupId: string, bookId: string) =>
    apiClient.post<BookWithVotes>(`/groups/${groupId}/votes/candidates`, {
      bookId,
    }),
};
