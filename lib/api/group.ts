import type {
  CreateGroupRequest,
  Group,
  GroupWithMembers,
  JoinGroupRequest,
} from '@/types';

import { apiClient } from './client';

export const groupApi = {
  create: (data: CreateGroupRequest) => apiClient.post<Group>('/groups', data),

  join: (data: JoinGroupRequest) => apiClient.post<Group>('/groups/join', data),

  getById: (id: string) => apiClient.get<GroupWithMembers>(`/groups/${id}`),

  getMyGroups: () => apiClient.get<Group[]>('/groups/my'),
};
