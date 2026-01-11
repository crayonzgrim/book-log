import type {
  Post,
  PostWithUser,
} from '@/types';

import { apiClient } from './client';

export interface CreatePostRequest {
  groupId: string;
  bookId?: string;
  type: 'REVIEW' | 'GENERAL';
  title: string;
  content: string;
}

export interface UpdatePostRequest {
  title?: string;
  content?: string;
}

export const postApi = {
  create: (data: CreatePostRequest) =>
    apiClient.post<Post>('/posts', data),

  update: (id: string, data: UpdatePostRequest) =>
    apiClient.put<Post>(`/posts/${id}`, data),

  delete: (id: string) =>
    apiClient.delete<void>(`/posts/${id}`),

  getById: (id: string) =>
    apiClient.get<PostWithUser>(`/posts/${id}`),

  getByGroup: (groupId: string) =>
    apiClient.get<PostWithUser[]>(`/groups/${groupId}/posts`),

  getMyPosts: () =>
    apiClient.get<PostWithUser[]>('/posts/my'),
};
