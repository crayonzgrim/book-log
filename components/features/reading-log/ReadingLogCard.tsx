'use client';

import { MoreVertical, Pencil, Trash2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Progress } from '@/components/ui/progress';
import { useDeleteReadingLog } from '@/lib/hooks/use-reading-logs';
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
  const router = useRouter();
  const deleteLog = useDeleteReadingLog();
  const status = STATUS_LABELS[log.status] || STATUS_LABELS.READING;
  const progressText =
    log.progressType === 'PERCENT'
      ? `${log.progressValue}%`
      : `${log.progressValue}페이지`;

  // 진행률 계산 (퍼센트인 경우만 프로그레스 바 표시)
  const showProgress = log.progressType === 'PERCENT' && log.status !== 'FINISHED';
  const progressValue = log.status === 'FINISHED' ? 100 : log.progressValue;

  const handleEdit = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    router.push(`/my-books/${log.id}/edit`);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm('정말 이 독서 기록을 삭제하시겠습니까?')) {
      deleteLog.mutate(log.id, {
        onSuccess: () => {
          toast.success('독서 기록이 삭제되었습니다.');
        },
        onError: () => {
          toast.error('독서 기록 삭제에 실패했습니다.');
        },
      });
    }
  };

  return (
    <Card className="hover:bg-accent cursor-pointer transition-colors">
      <CardContent className="flex gap-4 p-4">
        <Link
          href={`/books/${log.bookId}`}
          className="bg-muted relative h-24 w-16 shrink-0 overflow-hidden rounded"
        >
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
        </Link>
        <Link
          href={`/books/${log.bookId}`}
          className="flex min-w-0 flex-1 flex-col justify-center gap-1"
        >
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
          {showProgress && (
            <Progress value={progressValue} className="mt-1 h-1.5" />
          )}
          {log.memo && (
            <p className="text-muted-foreground line-clamp-1 text-xs">
              &quot;{log.memo}&quot;
            </p>
          )}
        </Link>
        <DropdownMenu>
          <DropdownMenuTrigger asChild onClick={(e: React.MouseEvent) => e.stopPropagation()}>
            <Button variant="ghost" size="icon" className="shrink-0">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={handleEdit}>
              <Pencil className="mr-2 h-4 w-4" />
              수정
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={handleDelete}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              삭제
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardContent>
    </Card>
  );
}
