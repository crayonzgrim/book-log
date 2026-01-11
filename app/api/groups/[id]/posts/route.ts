import { NextResponse } from 'next/server';

// Mock 데이터
const mockPosts = [
  {
    id: 'post-1',
    groupId: '1',
    userId: 'user-1',
    bookId: 'book-1',
    type: 'REVIEW',
    title: '데미안을 읽고 나서',
    content: JSON.stringify({
      root: {
        children: [
          {
            children: [{ text: '헤르만 헤세의 데미안은 정말 인상 깊은 책이었습니다.', type: 'text', version: 1 }],
            type: 'paragraph',
            version: 1,
          },
        ],
        type: 'root',
        version: 1,
      },
    }),
    createdAt: '2024-01-10T09:00:00Z',
    updatedAt: '2024-01-10T09:00:00Z',
    user: {
      id: 'user-1',
      email: 'reader1@example.com',
      createdAt: '2024-01-01T00:00:00Z',
    },
    book: {
      id: 'book-1',
      title: '데미안',
      author: '헤르만 헤세',
      isbn: '9788937460449',
      thumbnailUrl: 'https://picsum.photos/seed/demian/120/180',
      source: 'KYOBO',
    },
  },
  {
    id: 'post-2',
    groupId: '1',
    userId: 'user-2',
    type: 'GENERAL',
    title: '이번 달 독서 모임 일정 공유',
    content: JSON.stringify({
      root: {
        children: [
          {
            children: [{ text: '다음 주 토요일 오후 3시에 만나요!', type: 'text', version: 1 }],
            type: 'paragraph',
            version: 1,
          },
        ],
        type: 'root',
        version: 1,
      },
    }),
    createdAt: '2024-01-08T14:00:00Z',
    updatedAt: '2024-01-08T14:00:00Z',
    user: {
      id: 'user-2',
      email: 'reader2@example.com',
      createdAt: '2024-01-01T00:00:00Z',
    },
  },
  {
    id: 'post-3',
    groupId: '1',
    userId: 'user-1',
    bookId: 'book-2',
    type: 'REVIEW',
    title: '1984 - 조지 오웰',
    content: JSON.stringify({
      root: {
        children: [
          {
            children: [{ text: '디스토피아 소설의 고전. 현대 사회에도 많은 시사점을 주는 책입니다.', type: 'text', version: 1 }],
            type: 'paragraph',
            version: 1,
          },
        ],
        type: 'root',
        version: 1,
      },
    }),
    createdAt: '2024-01-05T11:00:00Z',
    updatedAt: '2024-01-05T11:00:00Z',
    user: {
      id: 'user-1',
      email: 'reader1@example.com',
      createdAt: '2024-01-01T00:00:00Z',
    },
    book: {
      id: 'book-2',
      title: '1984',
      author: '조지 오웰',
      isbn: '9788937460555',
      thumbnailUrl: 'https://picsum.photos/seed/1984/120/180',
      source: 'KYOBO',
    },
  },
];

// GET /api/groups/[id]/posts - 그룹 게시글 목록 조회
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: groupId } = await params;

  // 해당 그룹의 게시글만 필터링
  const groupPosts = mockPosts
    .filter((post) => post.groupId === groupId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  console.log(`[Mock] Fetched ${groupPosts.length} posts for group ${groupId}`);
  return NextResponse.json(groupPosts);
}
