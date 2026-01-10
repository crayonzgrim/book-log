import { NextResponse } from 'next/server';

// GET /api/groups/my - 내 모임 목록 (Mock: 빈 배열 반환)
export async function GET() {
  // TODO: 실제 백엔드 연동 시 사용자의 모임 목록 반환
  return NextResponse.json([]);
}
