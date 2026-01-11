import { NextResponse } from 'next/server';

import type { ReadingLogWithBookAndUser } from '@/types';

// Mock 모임 독서 기록 데이터
const MOCK_GROUP_READING_LOGS: ReadingLogWithBookAndUser[] = [
  {
    id: 'log-g1',
    userId: 'user-1',
    groupId: 'group-1',
    bookId: 'book-1',
    status: 'READING',
    progressValue: 75,
    progressType: 'PERCENT',
    memo: '재미있게 읽는 중!',
    updatedAt: new Date().toISOString(),
    book: {
      id: 'book-1',
      title: '클린 코드',
      author: '로버트 C. 마틴',
      isbn: '9788966260959',
      thumbnailUrl: 'https://placehold.co/120x174/e2e8f0/64748b?text=Clean+Code',
      source: 'KYOBO',
    },
    user: {
      id: 'user-1',
      email: 'alice@example.com',
      createdAt: new Date().toISOString(),
    },
  },
  {
    id: 'log-g2',
    userId: 'user-2',
    groupId: 'group-1',
    bookId: 'book-1',
    status: 'FINISHED',
    progressValue: 100,
    progressType: 'PERCENT',
    memo: '완독! 좋은 책이었어요',
    updatedAt: new Date().toISOString(),
    book: {
      id: 'book-1',
      title: '클린 코드',
      author: '로버트 C. 마틴',
      isbn: '9788966260959',
      thumbnailUrl: 'https://placehold.co/120x174/e2e8f0/64748b?text=Clean+Code',
      source: 'KYOBO',
    },
    user: {
      id: 'user-2',
      email: 'bob@example.com',
      createdAt: new Date().toISOString(),
    },
  },
  {
    id: 'log-g3',
    userId: 'user-3',
    groupId: 'group-1',
    bookId: 'book-2',
    status: 'READING',
    progressValue: 45,
    progressType: 'PAGE',
    memo: '',
    updatedAt: new Date().toISOString(),
    book: {
      id: 'book-2',
      title: '리팩터링 2판',
      author: '마틴 파울러',
      isbn: '9791162242742',
      thumbnailUrl: 'https://placehold.co/120x174/e2e8f0/64748b?text=Refactoring',
      source: 'KYOBO',
    },
    user: {
      id: 'user-3',
      email: 'charlie@example.com',
      createdAt: new Date().toISOString(),
    },
  },
  {
    id: 'log-g4',
    userId: 'user-1',
    groupId: 'group-1',
    bookId: 'book-3',
    status: 'STOPPED',
    progressValue: 30,
    progressType: 'PERCENT',
    memo: '잠시 쉬었다 읽을게요',
    updatedAt: new Date().toISOString(),
    book: {
      id: 'book-3',
      title: '도메인 주도 설계',
      author: '에릭 에반스',
      isbn: '9788992939850',
      thumbnailUrl: 'https://placehold.co/120x174/e2e8f0/64748b?text=DDD',
      source: 'KYOBO',
    },
    user: {
      id: 'user-1',
      email: 'alice@example.com',
      createdAt: new Date().toISOString(),
    },
  },
];

// GET /api/groups/[id]/reading-logs - 모임 독서 기록 목록
export async function GET() {
  return NextResponse.json(MOCK_GROUP_READING_LOGS);
}
