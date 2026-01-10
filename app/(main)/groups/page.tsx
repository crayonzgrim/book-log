'use client';

import { Plus, Users } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function GroupsPage() {
  // TODO: 실제 모임 데이터 연동
  const groups: unknown[] = [];

  return (
    <div className="space-y-4 p-4">
      {/* 헤더 액션 */}
      <div className="flex gap-2">
        <Button className="flex-1" asChild>
          <Link href="/groups/new">
            <Plus className="mr-2 h-4 w-4" />
            모임 만들기
          </Link>
        </Button>
        <Button variant="outline" className="flex-1" asChild>
          <Link href="/groups/join">
            <Users className="mr-2 h-4 w-4" />
            초대 코드 입력
          </Link>
        </Button>
      </div>

      {/* 모임 목록 */}
      {groups.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12">
            <Users className="text-muted-foreground/50 h-12 w-12" />
            <div className="text-center">
              <p className="font-medium">참여 중인 모임이 없어요</p>
              <p className="text-muted-foreground mt-1 text-sm">
                모임을 만들거나 초대 코드로 참여해보세요
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">{/* TODO: 모임 카드 목록 렌더링 */}</div>
      )}
    </div>
  );
}
