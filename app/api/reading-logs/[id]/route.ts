import { NextResponse } from 'next/server';

// PUT /api/reading-logs/[id] - 독서 기록 수정
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    // Mock: 업데이트된 기록 반환
    const updatedLog = {
      id,
      userId: 'mock-user-id',
      groupId: body.groupId || '',
      bookId: body.bookId || '',
      status: body.status || 'READING',
      progressValue: body.progressValue || 0,
      progressType: body.progressType || 'PERCENT',
      memo: body.memo || '',
      updatedAt: new Date().toISOString(),
    };

    console.log(`[Mock] Reading log updated: ${id}`);
    return NextResponse.json(updatedLog);
  } catch {
    return NextResponse.json(
      { message: '서버 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
