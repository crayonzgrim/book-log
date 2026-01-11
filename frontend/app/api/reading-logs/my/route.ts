import { NextResponse } from 'next/server';

import type { ReadingLogWithBook } from '@/types';

// Mock 독서 기록 데이터
const MOCK_READING_LOGS: ReadingLogWithBook[] = [
  {
    id: 'log-1',
    userId: 'mock-user-id',
    groupId: 'group-1',
    bookId: 'book-1',
    status: 'READING',
    progressValue: 45,
    progressType: 'PERCENT',
    memo: '클린 코드의 핵심은 가독성!',
    updatedAt: new Date().toISOString(),
    book: {
      id: 'book-1',
      title: '클린 코드',
      author: '로버트 C. 마틴',
      isbn: '9788966260959',
      thumbnailUrl: 'https://placehold.co/120x174/e2e8f0/64748b?text=Clean+Code',
      source: 'KYOBO',
    },
  },
  {
    id: 'log-2',
    userId: 'mock-user-id',
    groupId: 'group-1',
    bookId: 'book-2',
    status: 'READING',
    progressValue: 120,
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
  },
  {
    id: 'log-3',
    userId: 'mock-user-id',
    groupId: 'group-1',
    bookId: 'book-3',
    status: 'FINISHED',
    progressValue: 100,
    progressType: 'PERCENT',
    memo: '프로그래머의 필독서',
    updatedAt: new Date().toISOString(),
    book: {
      id: 'book-3',
      title: '실용주의 프로그래머',
      author: '데이비드 토머스, 앤드류 헌트',
      isbn: '9788966261031',
      thumbnailUrl: 'https://placehold.co/120x174/e2e8f0/64748b?text=Pragmatic',
      source: 'KYOBO',
    },
  },
  {
    id: 'log-4',
    userId: 'mock-user-id',
    groupId: 'group-1',
    bookId: 'book-4',
    status: 'STOPPED',
    progressValue: 30,
    progressType: 'PERCENT',
    memo: '나중에 다시 읽어야겠다',
    updatedAt: new Date().toISOString(),
    book: {
      id: 'book-4',
      title: '도메인 주도 설계',
      author: '에릭 에반스',
      isbn: '9788992939850',
      thumbnailUrl: 'https://placehold.co/120x174/e2e8f0/64748b?text=DDD',
      source: 'KYOBO',
    },
  },
];

// GET /api/reading-logs/my - 내 독서 기록 목록
export async function GET() {
  return NextResponse.json(MOCK_READING_LOGS);
}
