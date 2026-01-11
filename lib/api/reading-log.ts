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

  update: (id: string, data: UpdateReadingLogRequest) =>
    apiClient.put<ReadingLog>(`/reading-logs/${id}`, data),

  getMyLogs: () =>
    apiClient.get<ReadingLogWithBook[]>('/reading-logs/my'),

  getByGroup: (groupId: string) =>
    apiClient.get<ReadingLogWithBookAndUser[]>(`/groups/${groupId}/reading-logs`),

  shareToGroup: (logId: string, groupId: string) =>
    apiClient.post<ReadingLog>(`/reading-logs/${logId}/share`, { groupId }),
};
