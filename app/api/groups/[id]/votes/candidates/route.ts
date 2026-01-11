import { NextResponse } from 'next/server';

import type { BookWithVotes } from '@/types';

// Mock 투표 후보 데이터
const MOCK_CANDIDATES: BookWithVotes[] = [
  {
    id: 'book-5',
    title: '함께 자라기',
    author: '김창준',
    isbn: '9788966262335',
    thumbnailUrl: 'https://placehold.co/120x174/e2e8f0/64748b?text=Growing',
    source: 'KYOBO',
    votes: [
      { id: 'v1', groupId: 'group-1', bookId: 'book-5', userId: 'user-1', createdAt: new Date().toISOString() },
      { id: 'v2', groupId: 'group-1', bookId: 'book-5', userId: 'user-2', createdAt: new Date().toISOString() },
      { id: 'v3', groupId: 'group-1', bookId: 'book-5', userId: 'user-3', createdAt: new Date().toISOString() },
    ],
    voteCount: 3,
    hasUserVoted: true,
  },
  {
    id: 'book-6',
    title: '객체지향의 사실과 오해',
    author: '조영호',
    isbn: '9788998139766',
    thumbnailUrl: 'https://placehold.co/120x174/e2e8f0/64748b?text=OOP',
    source: 'KYOBO',
    votes: [
      { id: 'v4', groupId: 'group-1', bookId: 'book-6', userId: 'user-2', createdAt: new Date().toISOString() },
      { id: 'v5', groupId: 'group-1', bookId: 'book-6', userId: 'user-4', createdAt: new Date().toISOString() },
    ],
    voteCount: 2,
    hasUserVoted: false,
  },
  {
    id: 'book-7',
    title: '테스트 주도 개발',
    author: '켄트 벡',
    isbn: '9788966261024',
    thumbnailUrl: 'https://placehold.co/120x174/e2e8f0/64748b?text=TDD',
    source: 'KYOBO',
    votes: [
      { id: 'v6', groupId: 'group-1', bookId: 'book-7', userId: 'user-5', createdAt: new Date().toISOString() },
    ],
    voteCount: 1,
    hasUserVoted: false,
  },
];

// GET /api/groups/[id]/votes/candidates - 투표 후보 목록
export async function GET() {
  // 득표 수 내림차순 정렬
  const sorted = [...MOCK_CANDIDATES].sort((a, b) => b.voteCount - a.voteCount);
  return NextResponse.json(sorted);
}

// POST /api/groups/[id]/votes/candidates - 후보 책 추가
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { bookId } = body;

    const newCandidate: BookWithVotes = {
      id: bookId,
      title: '새로 추가된 책',
      author: '작가명',
      isbn: '1234567890',
      thumbnailUrl: 'https://placehold.co/120x174/e2e8f0/64748b?text=New',
      source: 'KYOBO',
      votes: [],
      voteCount: 0,
      hasUserVoted: false,
    };

    console.log(`[Mock] Candidate added: ${bookId}`);
    return NextResponse.json(newCandidate);
  } catch {
    return NextResponse.json(
      { message: '서버 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
