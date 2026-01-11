import { NextResponse } from 'next/server';

// Mock: 테스트용 초대 코드
const VALID_INVITE_CODES: Record<
  string,
  {
    id: string;
    name: string;
    inviteCode: string;
    createdBy: string;
    createdAt: string;
  }
> = {
  TEST01: {
    id: 'group-test-1',
    name: '테스트 독서 모임',
    inviteCode: 'TEST01',
    createdBy: 'mock-user-id',
    createdAt: new Date().toISOString(),
  },
  BOOK22: {
    id: 'group-test-2',
    name: '월요일 북클럽',
    inviteCode: 'BOOK22',
    createdBy: 'mock-user-id',
    createdAt: new Date().toISOString(),
  },
};

export async function POST(request: Request) {
  try {
    const { inviteCode } = await request.json();

    if (!inviteCode || typeof inviteCode !== 'string') {
      return NextResponse.json(
        { message: '초대 코드를 입력해주세요.' },
        { status: 400 }
      );
    }

    const code = inviteCode.trim().toUpperCase();
    const group = VALID_INVITE_CODES[code];

    if (!group) {
      return NextResponse.json(
        { message: '유효하지 않은 초대 코드입니다.' },
        { status: 404 }
      );
    }

    console.log(`[Mock] Joined group: ${group.name}`);
    return NextResponse.json(group);
  } catch {
    return NextResponse.json(
      { message: '서버 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
