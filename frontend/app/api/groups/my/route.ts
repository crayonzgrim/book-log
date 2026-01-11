import { NextResponse } from 'next/server';

import type { Group } from '@/types';

// Mock 내 모임 데이터
const MOCK_MY_GROUPS: Group[] = [
  {
    id: 'group-1',
    name: '개발자 북클럽',
    inviteCode: 'DEV001',
    createdBy: 'mock-user-id',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'group-2',
    name: '주말 독서 모임',
    inviteCode: 'BOOK22',
    createdBy: 'user-2',
    createdAt: new Date().toISOString(),
  },
];

// GET /api/groups/my - 내 모임 목록
export async function GET() {
  return NextResponse.json(MOCK_MY_GROUPS);
}
