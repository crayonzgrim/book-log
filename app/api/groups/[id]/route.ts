import { NextResponse } from 'next/server';

// Mock 데이터
const MOCK_GROUPS: Record<
  string,
  {
    id: string;
    name: string;
    inviteCode: string;
    createdBy: string;
    createdAt: string;
    members: { id: string; email: string; createdAt: string }[];
    memberCount: number;
  }
> = {
  'group-test-1': {
    id: 'group-test-1',
    name: '테스트 독서 모임',
    inviteCode: 'TEST01',
    createdBy: 'mock-user-id',
    createdAt: new Date().toISOString(),
    members: [
      {
        id: 'mock-user-id',
        email: 'test@example.com',
        createdAt: new Date().toISOString(),
      },
    ],
    memberCount: 1,
  },
  'group-test-2': {
    id: 'group-test-2',
    name: '월요일 북클럽',
    inviteCode: 'BOOK22',
    createdBy: 'mock-user-id',
    createdAt: new Date().toISOString(),
    members: [
      {
        id: 'mock-user-id',
        email: 'test@example.com',
        createdAt: new Date().toISOString(),
      },
    ],
    memberCount: 1,
  },
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  // 동적으로 생성된 그룹도 처리
  const group = MOCK_GROUPS[id] || {
    id,
    name: '새로 만든 모임',
    inviteCode: 'NEWGRP',
    createdBy: 'mock-user-id',
    createdAt: new Date().toISOString(),
    members: [
      {
        id: 'mock-user-id',
        email: 'test@example.com',
        createdAt: new Date().toISOString(),
      },
    ],
    memberCount: 1,
  };

  return NextResponse.json(group);
}
