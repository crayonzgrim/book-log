import { NextResponse } from 'next/server';

// POST /api/reading-logs/[id]/share - 독서 기록을 모임에 공유
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: logId } = await params;
    const body = await request.json();
    const { groupId } = body;

    // Mock: 공유된 기록 반환
    const sharedLog = {
      id: logId,
      groupId,
      userId: 'mock-user-id',
      sharedAt: new Date().toISOString(),
    };

    console.log(`[Mock] Reading log ${logId} shared to group ${groupId}`);
    return NextResponse.json(sharedLog);
  } catch {
    return NextResponse.json(
      { message: '서버 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
