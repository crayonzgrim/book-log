import { NextResponse } from 'next/server';

// Mock 내 게시글 데이터
const mockMyPosts = [
  {
    id: 'post-1',
    groupId: 'group-1',
    userId: 'mock-user-id',
    bookId: 'book-1',
    type: 'REVIEW',
    title: '원씽을 읽고',
    content: JSON.stringify({
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: '이 책은 정말 집중의 중요성을 일깨워 주었습니다.' },
          ],
        },
      ],
    }),
    createdAt: '2025-01-10T10:00:00Z',
    updatedAt: '2025-01-10T10:00:00Z',
    user: {
      id: 'mock-user-id',
      email: 'user@example.com',
      createdAt: '2025-01-01T00:00:00Z',
    },
    book: {
      id: 'book-1',
      title: '원씽 (The One Thing)',
      author: '게리 켈러',
      isbn: '9788901234567',
      thumbnailUrl: 'https://placehold.co/120x174?text=원씽',
      source: 'KYOBO',
    },
  },
  {
    id: 'post-2',
    groupId: 'group-1',
    userId: 'mock-user-id',
    bookId: null,
    type: 'GENERAL',
    title: '이번 달 독서 계획',
    content: JSON.stringify({
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: '이번 달에는 자기계발서 3권을 읽어보려고 합니다.' },
          ],
        },
      ],
    }),
    createdAt: '2025-01-09T10:00:00Z',
    updatedAt: '2025-01-09T10:00:00Z',
    user: {
      id: 'mock-user-id',
      email: 'user@example.com',
      createdAt: '2025-01-01T00:00:00Z',
    },
    book: null,
  },
];

// GET /api/posts/my - 내 게시글 목록 조회
export async function GET() {
  try {
    return NextResponse.json(mockMyPosts);
  } catch {
    return NextResponse.json(
      { message: '서버 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
