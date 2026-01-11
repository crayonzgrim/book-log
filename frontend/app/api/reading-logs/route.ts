import { NextResponse } from 'next/server';

// Mock 독서 기록 저장소
const readingLogs: Map<
  string,
  {
    id: string;
    userId: string;
    groupId: string;
    bookId: string;
    status: 'READING' | 'STOPPED' | 'FINISHED';
    progressValue: number;
    progressType: 'PAGE' | 'PERCENT';
    memo: string;
    updatedAt: string;
  }
> = new Map();

// POST /api/reading-logs - 독서 기록 생성
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { groupId, bookId, status, progressValue, progressType, memo } = body;

    if (!bookId || !status) {
      return NextResponse.json(
        { message: '필수 정보를 입력해주세요.' },
        { status: 400 }
      );
    }

    const log = {
      id: `log-${Date.now()}`,
      userId: 'mock-user-id',
      groupId: groupId || '',
      bookId,
      status,
      progressValue: progressValue || 0,
      progressType: progressType || 'PERCENT',
      memo: memo || '',
      updatedAt: new Date().toISOString(),
    };

    readingLogs.set(log.id, log);
    console.log(`[Mock] Reading log created: ${log.id}`);

    return NextResponse.json(log);
  } catch {
    return NextResponse.json(
      { message: '서버 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
