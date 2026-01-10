'use client';

import Image from 'next/image';
import Link from 'next/link';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import type { ReadingLogWithBook } from '@/types';

interface ReadingLogCardProps {
  log: ReadingLogWithBook;
}

const STATUS_LABELS: Record<string, { label: string; variant: 'default' | 'secondary' | 'outline' }> = {
  READING: { label: '읽는 중', variant: 'default' },
  FINISHED: { label: '완독', variant: 'secondary' },
  STOPPED: { label: '중단', variant: 'outline' },
};

export function ReadingLogCard({ log }: ReadingLogCardProps) {
  const status = STATUS_LABELS[log.status] || STATUS_LABELS.READING;
  const progressText =
    log.progressType === 'PERCENT'
      ? `${log.progressValue}%`
      : `${log.progressValue}페이지`;

  return (
    <Link href={`/books/${log.bookId}`}>
      <Card className="cursor-pointer transition-colors hover:bg-accent">
        <CardContent className="flex gap-4 p-4">
          <div className="relative h-24 w-16 shrink-0 overflow-hidden rounded bg-muted">
            {log.book.thumbnailUrl ? (
              <Image
                src={log.book.thumbnailUrl}
                alt={log.book.title}
                fill
                className="object-cover"
                sizes="64px"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
                No Image
              </div>
            )}
          </div>
          <div className="flex min-w-0 flex-1 flex-col justify-center gap-1">
            <div className="flex items-center gap-2">
              <Badge variant={status.variant} className="shrink-0">
                {status.label}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {progressText}
              </span>
            </div>
            <h3 className="line-clamp-1 font-medium leading-tight">
              {log.book.title}
            </h3>
            <p className="truncate text-sm text-muted-foreground">
              {log.book.author}
            </p>
            {log.memo && (
              <p className="line-clamp-1 text-xs text-muted-foreground">
                &quot;{log.memo}&quot;
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
