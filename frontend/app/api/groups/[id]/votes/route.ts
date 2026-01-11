import { NextResponse } from 'next/server';

import type { Vote } from '@/types';

// POST /api/groups/[id]/votes - 투표하기
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: groupId } = await params;
    const body = await request.json();
    const { bookId } = body;

    const vote: Vote = {
      id: `vote-${Date.now()}`,
      groupId,
      bookId,
      userId: 'mock-user-id',
      createdAt: new Date().toISOString(),
    };

    console.log(`[Mock] Vote created: ${groupId} - ${bookId}`);
    return NextResponse.json(vote);
  } catch {
    return NextResponse.json(
      { message: '서버 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
