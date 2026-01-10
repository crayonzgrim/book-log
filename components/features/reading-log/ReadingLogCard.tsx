'use client';

import Image from 'next/image';
import Link from 'next/link';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import type { ReadingLogWithBook } from '@/types';

interface ReadingLogCardProps {
  log: ReadingLogWithBook;
}

const STATUS_LABELS: Record<
  string,
  { label: string; variant: 'default' | 'secondary' | 'outline' }
> = {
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
      <Card className="hover:bg-accent cursor-pointer transition-colors">
        <CardContent className="flex gap-4 p-4">
          <div className="bg-muted relative h-24 w-16 shrink-0 overflow-hidden rounded">
            {log.book.thumbnailUrl ? (
              <Image
                src={log.book.thumbnailUrl}
                alt={log.book.title}
                fill
                className="object-cover"
                sizes="64px"
                unoptimized={log.book.thumbnailUrl.includes('placehold.co')}
              />
            ) : (
              <div className="text-muted-foreground flex h-full w-full items-center justify-center text-xs">
                No Image
              </div>
            )}
          </div>
          <div className="flex min-w-0 flex-1 flex-col justify-center gap-1">
            <div className="flex items-center gap-2">
              <Badge variant={status.variant} className="shrink-0">
                {status.label}
              </Badge>
              <span className="text-muted-foreground text-xs">
                {progressText}
              </span>
            </div>
            <h3 className="line-clamp-1 leading-tight font-medium">
              {log.book.title}
            </h3>
            <p className="text-muted-foreground truncate text-sm">
              {log.book.author}
            </p>
            {log.memo && (
              <p className="text-muted-foreground line-clamp-1 text-xs">
                &quot;{log.memo}&quot;
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
