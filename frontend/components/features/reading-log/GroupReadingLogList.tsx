'use client';

import { BookOpen } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useMemo } from 'react';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useGroupReadingLogs } from '@/lib/hooks/use-reading-logs';
import type { ReadingLogWithBookAndUser } from '@/types';

interface GroupReadingLogListProps {
  groupId: string;
}

const STATUS_LABELS: Record<
  string,
  { label: string; variant: 'default' | 'secondary' | 'outline' }
> = {
  READING: { label: '읽는 중', variant: 'default' },
  FINISHED: { label: '완독', variant: 'secondary' },
  STOPPED: { label: '중단', variant: 'outline' },
};

// 유저별로 그룹화된 타입
interface GroupedLogs {
  user: {
    id: string;
    email: string;
  };
  logs: ReadingLogWithBookAndUser[];
}

export function GroupReadingLogList({ groupId }: GroupReadingLogListProps) {
  const { data: logs = [], isLoading } = useGroupReadingLogs(groupId);

  // 유저별로 그룹화
  const groupedByUser = useMemo(() => {
    const userMap = new Map<string, GroupedLogs>();

    logs.forEach((log) => {
      const existing = userMap.get(log.user.id);
      if (existing) {
        existing.logs.push(log);
      } else {
        userMap.set(log.user.id, {
          user: log.user,
          logs: [log],
        });
      }
    });

    return Array.from(userMap.values());
  }, [logs]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (logs.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-8">
        <BookOpen className="text-muted-foreground/50 h-10 w-10" />
        <p className="text-muted-foreground text-sm">아직 독서 기록이 없어요</p>
        <Button variant="outline" size="sm" asChild>
          <Link href="/books">책 검색하기</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {groupedByUser.map(({ user, logs: userLogs }) => (
        <div key={user.id} className="space-y-3">
          {/* 유저 헤더 */}
          <div className="flex items-center gap-2">
            <Avatar className="h-7 w-7">
              <AvatarFallback className="text-xs">
                {user.email.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <span className="text-sm font-medium">
              {user.email.split('@')[0]}
            </span>
            <Badge variant="outline" className="ml-auto text-xs">
              {userLogs.length}권
            </Badge>
          </div>

          {/* 유저의 책 목록 */}
          <div className="space-y-2 pl-9">
            {userLogs.map((log) => {
              const status = STATUS_LABELS[log.status] || STATUS_LABELS.READING;
              const progressText =
                log.progressType === 'PERCENT'
                  ? `${log.progressValue}%`
                  : `${log.progressValue}p`;

              return (
                <Card key={log.id}>
                  <CardContent className="flex gap-3 p-3">
                    {/* 책 썸네일 */}
                    <div className="bg-muted relative h-16 w-12 shrink-0 overflow-hidden rounded">
                      {log.book.thumbnailUrl ? (
                        <Image
                          src={log.book.thumbnailUrl}
                          alt={log.book.title}
                          fill
                          className="object-cover"
                          sizes="48px"
                          unoptimized={log.book.thumbnailUrl.includes(
                            'placehold.co'
                          )}
                        />
                      ) : (
                        <div className="text-muted-foreground flex h-full w-full items-center justify-center text-[10px]">
                          No Image
                        </div>
                      )}
                    </div>

                    {/* 책 정보 */}
                    <div className="flex min-w-0 flex-1 flex-col justify-center gap-1">
                      <h4 className="line-clamp-1 text-sm font-medium leading-tight">
                        {log.book.title}
                      </h4>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={status.variant}
                          className="h-5 text-[10px]"
                        >
                          {status.label}
                        </Badge>
                        <span className="text-muted-foreground text-xs">
                          {progressText}
                        </span>
                      </div>
                      {log.memo && (
                        <p className="text-muted-foreground line-clamp-1 text-xs">
                          &quot;{log.memo}&quot;
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
