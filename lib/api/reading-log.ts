import type {
  CreateReadingLogRequest,
  ReadingLog,
  ReadingLogWithBook,
  ReadingLogWithBookAndUser,
  UpdateReadingLogRequest,
} from '@/types';

import { apiClient } from './client';

export const readingLogApi = {
  create: (data: CreateReadingLogRequest) =>
    apiClient.post<ReadingLog>('/reading-logs', data),

  getById: (id: string) =>
    apiClient.get<ReadingLogWithBook>(`/reading-logs/${id}`),

  update: (id: string, data: UpdateReadingLogRequest) =>
    apiClient.put<ReadingLog>(`/reading-logs/${id}`, data),

  delete: (id: string) =>
    apiClient.delete(`/reading-logs/${id}`),

  getMyLogs: () =>
    apiClient.get<ReadingLogWithBook[]>('/reading-logs/my'),

  getByGroup: (groupId: string) =>
    apiClient.get<ReadingLogWithBookAndUser[]>(`/groups/${groupId}/reading-logs`),

  shareToGroup: (logId: string, groupId: string) =>
    apiClient.post<ReadingLog>(`/reading-logs/${logId}/share`, { groupId }),
};
