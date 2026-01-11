import { NextResponse } from 'next/server';

// Mock 게시글 데이터
const mockPosts = [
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
];

// GET /api/posts/[id] - 게시글 상세 조회
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const post = mockPosts.find((p) => p.id === id);

    if (!post) {
      return NextResponse.json(
        { message: '게시글을 찾을 수 없습니다.' },
        { status: 404 }
      );
    }

    return NextResponse.json(post);
  } catch {
    return NextResponse.json(
      { message: '서버 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}

// PUT /api/posts/[id] - 게시글 수정
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const updatedPost = {
      id,
      ...body,
      updatedAt: new Date().toISOString(),
    };

    console.log('[Mock] Post updated:', id);
    return NextResponse.json(updatedPost);
  } catch {
    return NextResponse.json(
      { message: '서버 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}

// DELETE /api/posts/[id] - 게시글 삭제
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    console.log('[Mock] Post deleted:', id);
    return new NextResponse(null, { status: 204 });
  } catch {
    return NextResponse.json(
      { message: '서버 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
