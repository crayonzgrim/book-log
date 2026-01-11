import { NextResponse } from 'next/server';

// DELETE /api/groups/[id]/votes/[bookId] - 투표 취소
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string; bookId: string }> }
) {
  try {
    const { id: groupId, bookId } = await params;

    console.log(`[Mock] Vote removed: ${groupId} - ${bookId}`);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { message: '서버 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
