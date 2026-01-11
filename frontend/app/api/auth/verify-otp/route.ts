import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { email, code } = await request.json();

    if (!email || !code) {
      return NextResponse.json(
        { message: '이메일과 인증 코드를 입력해주세요.' },
        { status: 400 }
      );
    }

    // TODO: 실제 백엔드 연동 시 이 부분 교체
    // Mock: "123456" 코드만 성공
    if (code !== '123456') {
      return NextResponse.json(
        { message: '인증 코드가 올바르지 않습니다.' },
        { status: 401 }
      );
    }

    console.log(`[Mock] OTP verified for: ${email}`);

    return NextResponse.json({
      user: {
        id: 'mock-user-id',
        email,
        createdAt: new Date().toISOString(),
      },
      token: 'mock-jwt-token',
    });
  } catch {
    return NextResponse.json(
      { message: '서버 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
