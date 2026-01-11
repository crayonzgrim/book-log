import { NextResponse } from 'next/server';

// Mock 독서 기록 데이터
const mockReadingLogs = [
  {
    id: 'log-1',
    userId: 'mock-user-id',
    groupId: 'group-1',
    bookId: 'book-1',
    status: 'READING',
    progressValue: 45,
    progressType: 'PERCENT',
    memo: '집중력의 중요성에 대해 배우는 중',
    updatedAt: '2025-01-10T10:00:00Z',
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

// GET /api/reading-logs/[id] - 독서 기록 상세 조회
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const log = mockReadingLogs.find((l) => l.id === id);

    if (!log) {
      return NextResponse.json(
        { message: '독서 기록을 찾을 수 없습니다.' },
        { status: 404 }
      );
    }

    return NextResponse.json(log);
  } catch {
    return NextResponse.json(
      { message: '서버 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}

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

// DELETE /api/reading-logs/[id] - 독서 기록 삭제
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    console.log(`[Mock] Reading log deleted: ${id}`);
    return new NextResponse(null, { status: 204 });
  } catch {
    return NextResponse.json(
      { message: '서버 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
