'use client';

import Link from 'next/link';
import { use } from 'react';

import { ReadingLogForm } from '@/components/features/reading-log/ReadingLogForm';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useBook } from '@/lib/hooks/use-books';

interface ReadingLogPageProps {
  params: Promise<{ id: string }>;
}

export default function ReadingLogPage({ params }: ReadingLogPageProps) {
  const { id } = use(params);
  const { data: book, isLoading, error } = useBook(id);

  if (isLoading) {
    return (
      <div className="space-y-4 p-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 p-8">
        <p className="text-muted-foreground">책을 찾을 수 없습니다.</p>
        <Button variant="outline" asChild>
          <Link href="/books">책 검색으로 돌아가기</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="p-4">
      <ReadingLogForm book={book} />
    </div>
  );
}
