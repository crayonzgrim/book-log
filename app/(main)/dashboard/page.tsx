'use client';

import { BookOpen, Plus, Users } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAuthStore } from '@/lib/store/auth-store';

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);

  return (
    <div className="space-y-6 p-4">
      {/* 환영 메시지 */}
      <section>
        <h2 className="text-xl font-bold">
          안녕하세요{user?.email ? `, ${user.email.split('@')[0]}님` : ''}!
        </h2>
        <p className="text-muted-foreground mt-1 text-sm">
          오늘도 함께 읽어볼까요?
        </p>
      </section>

      {/* 빠른 액션 */}
      <section className="grid grid-cols-2 gap-3">
        <Link href="/groups/new">
          <Card className="hover:bg-accent cursor-pointer transition-colors">
            <CardContent className="flex flex-col items-center gap-2 p-4">
              <div className="bg-primary/10 flex h-10 w-10 items-center justify-center rounded-full">
                <Plus className="text-primary h-5 w-5" />
              </div>
              <span className="text-sm font-medium">모임 만들기</span>
            </CardContent>
          </Card>
        </Link>

        <Link href="/groups/join">
          <Card className="hover:bg-accent cursor-pointer transition-colors">
            <CardContent className="flex flex-col items-center gap-2 p-4">
              <div className="bg-primary/10 flex h-10 w-10 items-center justify-center rounded-full">
                <Users className="text-primary h-5 w-5" />
              </div>
              <span className="text-sm font-medium">모임 참여</span>
            </CardContent>
          </Card>
        </Link>
      </section>

      {/* 내 모임 */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-semibold">내 모임</h3>
          <Link
            href="/groups"
            className="text-muted-foreground hover:text-foreground text-sm"
          >
            전체보기
          </Link>
        </div>

        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-8">
            <Users className="text-muted-foreground/50 h-10 w-10" />
            <p className="text-muted-foreground text-sm">
              아직 참여한 모임이 없어요
            </p>
            <Button variant="outline" size="sm" asChild>
              <Link href="/groups/join">모임 참여하기</Link>
            </Button>
          </CardContent>
        </Card>
      </section>

      {/* 최근 독서 기록 */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-semibold">최근 독서 기록</h3>
          <Link
            href="/my-books"
            className="text-muted-foreground hover:text-foreground text-sm"
          >
            전체보기
          </Link>
        </div>

        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-8">
            <BookOpen className="text-muted-foreground/50 h-10 w-10" />
            <p className="text-muted-foreground text-sm">
              아직 기록한 책이 없어요
            </p>
            <Button variant="outline" size="sm" asChild>
              <Link href="/books">책 검색하기</Link>
            </Button>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
