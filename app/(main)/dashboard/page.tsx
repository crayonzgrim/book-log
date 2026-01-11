'use client';

import { BookOpen, ChevronRight, Plus, Share2, Users } from 'lucide-react';
import Link from 'next/link';

import { ReadingLogCard } from '@/components/features/reading-log/ReadingLogCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useMyGroups } from '@/lib/hooks/use-groups';
import { useMyReadingLogs } from '@/lib/hooks/use-reading-logs';
import { useAuthStore } from '@/lib/store/auth-store';

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const { data: groups = [], isLoading: isGroupsLoading } = useMyGroups();
  const { data: readingLogs = [], isLoading: isLogsLoading } = useMyReadingLogs();

  // 최근 독서 기록 3개만
  const recentLogs = readingLogs.slice(0, 3);
  // 읽는 중인 책만
  const readingBooks = readingLogs.filter((log) => log.status === 'READING');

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

      {/* 읽고 있는 책 모임에 공유하기 */}
      {readingBooks.length > 0 && groups.length > 0 && (
        <section>
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="bg-primary/10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full">
                  <Share2 className="text-primary h-5 w-5" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">
                    읽고 있는 책을 모임에 공유해보세요
                  </p>
                  <p className="text-muted-foreground text-xs">
                    {readingBooks.length}권의 책을 모임원들과 나눌 수 있어요
                  </p>
                </div>
                <Button size="sm" asChild>
                  <Link href="/my-books/share">공유</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>
      )}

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

        {isGroupsLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : groups.length === 0 ? (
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
        ) : (
          <div className="space-y-2">
            {groups.slice(0, 3).map((group) => (
              <Link key={group.id} href={`/groups/${group.id}`}>
                <Card className="hover:bg-accent cursor-pointer transition-colors">
                  <CardContent className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-3">
                      <div className="bg-muted flex h-10 w-10 items-center justify-center rounded-full">
                        <Users className="text-muted-foreground h-5 w-5" />
                      </div>
                      <span className="font-medium">{group.name}</span>
                    </div>
                    <ChevronRight className="text-muted-foreground h-5 w-5" />
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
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

        {isLogsLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
          </div>
        ) : recentLogs.length === 0 ? (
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
        ) : (
          <div className="space-y-3">
            {recentLogs.map((log) => (
              <ReadingLogCard key={log.id} log={log} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
