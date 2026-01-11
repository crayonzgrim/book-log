import { NextResponse } from 'next/server';

// POST /api/posts - 게시글 생성
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { groupId, bookId, type, title, content } = body;

    // Mock: 새 게시글 생성
    const newPost = {
      id: `post-${Date.now()}`,
      groupId,
      userId: 'mock-user-id',
      bookId: bookId || null,
      type,
      title,
      content,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    console.log('[Mock] Post created:', newPost.id);
    return NextResponse.json(newPost, { status: 201 });
  } catch {
    return NextResponse.json(
      { message: '서버 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
