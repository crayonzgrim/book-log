import { NextResponse } from 'next/server';

// Mock 데이터 저장소 (실제로는 DB 사용)
const groups: Map<
  string,
  {
    id: string;
    name: string;
    inviteCode: string;
    createdBy: string;
    createdAt: string;
  }
> = new Map();

function generateInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// POST /api/groups - 모임 생성
export async function POST(request: Request) {
  try {
    const { name } = await request.json();

    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json(
        { message: '모임 이름을 입력해주세요.' },
        { status: 400 }
      );
    }

    const group = {
      id: `group-${Date.now()}`,
      name: name.trim(),
      inviteCode: generateInviteCode(),
      createdBy: 'mock-user-id',
      createdAt: new Date().toISOString(),
    };

    groups.set(group.id, group);
    console.log(`[Mock] Group created: ${group.name} (${group.inviteCode})`);

    return NextResponse.json(group);
  } catch {
    return NextResponse.json(
      { message: '서버 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}

// GET /api/groups/my - 내 모임 목록
export async function GET() {
  const myGroups = Array.from(groups.values());
  return NextResponse.json(myGroups);
}
