import { NextResponse } from 'next/server';

// Mock 모임 게시글 데이터
const mockGroupPosts = [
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
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: '한 가지에 집중하는 것이 얼마나 중요한지 다시 한번 깨달았습니다.' },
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
    id: 'post-3',
    groupId: 'group-1',
    userId: 'user-2',
    bookId: 'book-2',
    type: 'REVIEW',
    title: '아토믹 해빗 완독 후기',
    content: JSON.stringify({
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: '습관의 힘에 대해 다시 한번 생각하게 되었습니다.' },
          ],
        },
      ],
    }),
    createdAt: '2025-01-08T15:00:00Z',
    updatedAt: '2025-01-08T15:00:00Z',
    user: {
      id: 'user-2',
      email: 'member2@example.com',
      createdAt: '2025-01-02T00:00:00Z',
    },
    book: {
      id: 'book-2',
      title: '아토믹 해빗',
      author: '제임스 클리어',
      isbn: '9788901234568',
      thumbnailUrl: 'https://placehold.co/120x174?text=아토믹해빗',
      source: 'KYOBO',
    },
  },
  {
    id: 'post-4',
    groupId: 'group-1',
    userId: 'user-3',
    bookId: null,
    type: 'GENERAL',
    title: '다음 주 오프라인 모임 일정',
    content: JSON.stringify({
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: '다음 주 토요일 오후 2시에 강남역 카페에서 모임을 가지려고 합니다.' },
          ],
        },
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: '참석 가능하신 분들은 댓글 남겨주세요!' },
          ],
        },
      ],
    }),
    createdAt: '2025-01-07T09:00:00Z',
    updatedAt: '2025-01-07T09:00:00Z',
    user: {
      id: 'user-3',
      email: 'member3@example.com',
      createdAt: '2025-01-03T00:00:00Z',
    },
    book: null,
  },
];

// GET /api/groups/[id]/posts - 모임 게시글 목록 조회
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: groupId } = await params;
    const posts = mockGroupPosts.filter((p) => p.groupId === groupId || groupId === 'group-1');

    return NextResponse.json(posts);
  } catch {
    return NextResponse.json(
      { message: '서버 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
