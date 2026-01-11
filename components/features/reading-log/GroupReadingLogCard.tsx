'use client';

import Image from 'next/image';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import type { ReadingLogWithBookAndUser } from '@/types';

interface GroupReadingLogCardProps {
  log: ReadingLogWithBookAndUser;
}

const STATUS_LABELS: Record<
  string,
  { label: string; variant: 'default' | 'secondary' | 'outline' }
> = {
  READING: { label: '읽는 중', variant: 'default' },
  FINISHED: { label: '완독', variant: 'secondary' },
  STOPPED: { label: '중단', variant: 'outline' },
};

export function GroupReadingLogCard({ log }: GroupReadingLogCardProps) {
  const status = STATUS_LABELS[log.status] || STATUS_LABELS.READING;
  const progressText =
    log.progressType === 'PERCENT'
      ? `${log.progressValue}%`
      : `${log.progressValue}페이지`;
  const userInitial = log.user.email.charAt(0).toUpperCase();

  return (
    <Card>
      <CardContent className="flex gap-3 p-4">
        {/* 책 썸네일 */}
        <div className="bg-muted relative h-20 w-14 shrink-0 overflow-hidden rounded">
          {log.book.thumbnailUrl ? (
            <Image
              src={log.book.thumbnailUrl}
              alt={log.book.title}
              fill
              className="object-cover"
              sizes="56px"
              unoptimized={log.book.thumbnailUrl.includes('placehold.co')}
            />
          ) : (
            <div className="text-muted-foreground flex h-full w-full items-center justify-center text-xs">
              No Image
            </div>
          )}
        </div>

        {/* 콘텐츠 */}
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          {/* 유저 정보 */}
          <div className="flex items-center gap-2">
            <Avatar className="h-5 w-5">
              <AvatarFallback className="text-[10px]">
                {userInitial}
              </AvatarFallback>
            </Avatar>
            <span className="text-muted-foreground truncate text-xs">
              {log.user.email}
            </span>
          </div>

          {/* 책 제목 */}
          <h4 className="line-clamp-1 text-sm font-medium leading-tight">
            {log.book.title}
          </h4>

          {/* 상태 & 진행도 */}
          <div className="flex items-center gap-2">
            <Badge variant={status.variant} className="h-5 text-[10px]">
              {status.label}
            </Badge>
            <span className="text-muted-foreground text-xs">{progressText}</span>
          </div>

          {/* 메모 */}
          {log.memo && (
            <p className="text-muted-foreground line-clamp-1 text-xs">
              &quot;{log.memo}&quot;
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
