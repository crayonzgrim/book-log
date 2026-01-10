import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email || typeof email !== 'string') {
      return NextResponse.json(
        { message: '이메일을 입력해주세요.' },
        { status: 400 }
      );
    }

    // TODO: 실제 백엔드 연동 시 이 부분 교체
    // Mock: 항상 성공 응답
    console.log(`[Mock] OTP requested for: ${email}`);

    return NextResponse.json({
      message: '인증 코드가 전송되었습니다.',
    });
  } catch {
    return NextResponse.json(
      { message: '서버 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
