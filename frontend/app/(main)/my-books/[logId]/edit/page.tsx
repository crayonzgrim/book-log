'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { use } from 'react';

import { ReadingLogForm } from '@/components/features/reading-log/ReadingLogForm';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useReadingLog } from '@/lib/hooks/use-reading-logs';

interface EditReadingLogPageProps {
  params: Promise<{ logId: string }>;
}

export default function EditReadingLogPage({ params }: EditReadingLogPageProps) {
  const { logId } = use(params);
  const router = useRouter();
  const { data: log, isLoading, error } = useReadingLog(logId);

  if (isLoading) {
    return (
      <div className="space-y-4 p-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (error || !log) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 p-8">
        <p className="text-muted-foreground">독서 기록을 찾을 수 없습니다.</p>
        <Button variant="outline" asChild>
          <Link href="/my-books">내 서재로 돌아가기</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="p-4">
      <div className="mb-6 flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/my-books">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <h1 className="text-xl font-bold">독서 기록 수정</h1>
      </div>

      <ReadingLogForm
        book={log.book}
        initialData={log}
        onSuccess={() => {
          router.push('/my-books');
        }}
      />
    </div>
  );
}
