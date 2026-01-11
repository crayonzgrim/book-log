'use client';

import { BookOpen } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useGroupReadingLogs } from '@/lib/hooks/use-reading-logs';

import { GroupReadingLogCard } from './GroupReadingLogCard';

interface GroupReadingLogListProps {
  groupId: string;
}

export function GroupReadingLogList({ groupId }: GroupReadingLogListProps) {
  const { data: logs = [], isLoading } = useGroupReadingLogs(groupId);

  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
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
    <div className="space-y-3">
      {logs.map((log) => (
        <GroupReadingLogCard key={log.id} log={log} />
      ))}
    </div>
  );
}
