import { NextResponse } from 'next/server';

// GET /api/reading-logs/my - 내 독서 기록 목록 (Mock: 빈 배열)
export async function GET() {
  // TODO: 실제 백엔드 연동 시 사용자의 독서 기록 반환
  return NextResponse.json([]);
}
