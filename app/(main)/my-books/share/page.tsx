'use client';

import { Check, Share2, Users } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useMyGroups } from '@/lib/hooks/use-groups';
import { useMyReadingLogs, useShareToGroup } from '@/lib/hooks/use-reading-logs';
import { cn } from '@/lib/utils';
import type { Group, ReadingLogWithBook } from '@/types';

const STATUS_LABELS: Record<string, string> = {
  READING: '읽는 중',
  FINISHED: '완독',
  STOPPED: '중단',
};

export default function SharePage() {
  const { data: logs = [], isLoading: isLogsLoading } = useMyReadingLogs();
  const { data: groups = [], isLoading: isGroupsLoading } = useMyGroups();
  const [selectedLog, setSelectedLog] = useState<ReadingLogWithBook | null>(null);
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const { mutate: shareToGroup, isPending } = useShareToGroup();

  const readingLogs = logs.filter((log) => log.status === 'READING');

  const handleShare = () => {
    if (!selectedLog || !selectedGroup) return;

    shareToGroup(
      { logId: selectedLog.id, groupId: selectedGroup.id },
      {
        onSuccess: () => {
          setIsSubmitted(true);
        },
      }
    );
  };

  if (isLogsLoading || isGroupsLoading) {
    return (
      <div className="space-y-4 p-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 p-8">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
          <Check className="h-8 w-8 text-green-600" />
        </div>
        <h2 className="text-xl font-bold">공유 완료!</h2>
        <p className="text-muted-foreground text-center text-sm">
          독서 기록이 모임에 공유되었습니다.
        </p>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href={`/groups/${selectedGroup?.id}`}>모임으로 이동</Link>
          </Button>
          <Button asChild>
            <Link href="/dashboard">홈으로</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (readingLogs.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 p-8">
        <Share2 className="text-muted-foreground/50 h-12 w-12" />
        <h2 className="text-lg font-bold">공유할 책이 없어요</h2>
        <p className="text-muted-foreground text-center text-sm">
          읽고 있는 책을 먼저 기록해보세요
        </p>
        <Button asChild>
          <Link href="/books">책 검색하기</Link>
        </Button>
      </div>
    );
  }

  if (groups.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 p-8">
        <Users className="text-muted-foreground/50 h-12 w-12" />
        <h2 className="text-lg font-bold">참여 중인 모임이 없어요</h2>
        <p className="text-muted-foreground text-center text-sm">
          모임에 참여하면 독서 기록을 공유할 수 있어요
        </p>
        <Button asChild>
          <Link href="/groups/join">모임 참여하기</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4">
      <div>
        <h2 className="text-xl font-bold">모임에 공유하기</h2>
        <p className="text-muted-foreground mt-1 text-sm">
          읽고 있는 책을 모임원들과 공유해보세요
        </p>
      </div>

      {/* Step 1: 책 선택 */}
      <section className="space-y-3">
        <h3 className="font-medium">1. 공유할 책 선택</h3>
        <div className="space-y-2">
          {readingLogs.map((log) => (
            <Card
              key={log.id}
              className={cn(
                'cursor-pointer transition-all',
                selectedLog?.id === log.id
                  ? 'border-primary ring-primary/50 ring-2'
                  : 'hover:bg-accent'
              )}
              onClick={() => setSelectedLog(log)}
            >
              <CardContent className="flex gap-3 p-3">
                <div className="bg-muted relative h-16 w-12 shrink-0 overflow-hidden rounded">
                  {log.book.thumbnailUrl ? (
                    <Image
                      src={log.book.thumbnailUrl}
                      alt={log.book.title}
                      fill
                      className="object-cover"
                      sizes="48px"
                      unoptimized={log.book.thumbnailUrl.includes('placehold.co')}
                    />
                  ) : (
                    <div className="text-muted-foreground flex h-full w-full items-center justify-center text-[10px]">
                      No Image
                    </div>
                  )}
                </div>
                <div className="flex min-w-0 flex-1 flex-col justify-center">
                  <h4 className="line-clamp-1 text-sm font-medium">
                    {log.book.title}
                  </h4>
                  <p className="text-muted-foreground text-xs">
                    {log.book.author}
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <Badge variant="outline" className="h-5 text-[10px]">
                      {STATUS_LABELS[log.status]}
                    </Badge>
                    <span className="text-muted-foreground text-xs">
                      {log.progressType === 'PERCENT'
                        ? `${log.progressValue}%`
                        : `${log.progressValue}p`}
                    </span>
                  </div>
                </div>
                {selectedLog?.id === log.id && (
                  <Check className="text-primary h-5 w-5 shrink-0 self-center" />
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Step 2: 모임 선택 */}
      <section className="space-y-3">
        <h3 className="font-medium">2. 공유할 모임 선택</h3>
        <div className="space-y-2">
          {groups.map((group) => (
            <Card
              key={group.id}
              className={cn(
                'cursor-pointer transition-all',
                selectedGroup?.id === group.id
                  ? 'border-primary ring-primary/50 ring-2'
                  : 'hover:bg-accent'
              )}
              onClick={() => setSelectedGroup(group)}
            >
              <CardContent className="flex items-center gap-3 p-3">
                <div
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-full',
                    selectedGroup?.id === group.id
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted'
                  )}
                >
                  <Users className="h-5 w-5" />
                </div>
                <span className="flex-1 font-medium">{group.name}</span>
                {selectedGroup?.id === group.id && (
                  <Check className="text-primary h-5 w-5" />
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* 공유 버튼 */}
      <Button
        className="h-12 w-full"
        disabled={!selectedLog || !selectedGroup || isPending}
        onClick={handleShare}
      >
        {isPending ? '공유 중...' : '모임에 공유하기'}
      </Button>
    </div>
  );
}
