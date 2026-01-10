'use client';

import { useQuery } from '@tanstack/react-query';

import { bookApi, type SearchBooksParams } from '@/lib/api/book';

export function useSearchBooks(params: SearchBooksParams) {
  return useQuery({
    queryKey: ['books', 'search', params.query, params.page],
    queryFn: () => bookApi.search(params),
    enabled: !!params.query && params.query.length >= 2,
    staleTime: 5 * 60 * 1000, // 5분
  });
}

export function useBook(id: string) {
  return useQuery({
    queryKey: ['books', id],
    queryFn: () => bookApi.getById(id),
    enabled: !!id,
  });
}
