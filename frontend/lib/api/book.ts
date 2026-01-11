import type { Book } from '@/types';

import { apiClient } from './client';

export interface SearchBooksParams {
  query: string;
  page?: number;
  limit?: number;
}

export interface SearchBooksResponse {
  books: Book[];
  total: number;
  page: number;
  hasMore: boolean;
}

export const bookApi = {
  search: (params: SearchBooksParams) =>
    apiClient.get<SearchBooksResponse>(
      `/books/search?q=${encodeURIComponent(params.query)}&page=${params.page || 1}&limit=${params.limit || 10}`
    ),

  getById: (id: string) => apiClient.get<Book>(`/books/${id}`),
};
