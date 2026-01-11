'use client';

import { BookOpen, Plus, Users } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { use } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useBook } from '@/lib/hooks/use-books';

interface BookDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function BookDetailPage({ params }: BookDetailPageProps) {
  const { id } = use(params);
  const { data: book, isLoading, error } = useBook(id);

  if (isLoading) {
    return (
      <div className="space-y-4 p-4">
        <div className="flex gap-4">
          <Skeleton className="h-36 w-24 shrink-0 rounded" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-1/3" />
          </div>
        </div>
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-32 w-full" />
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
    <div className="space-y-4 p-4">
      {/* 책 정보 */}
      <div className="flex gap-4">
        <div className="bg-muted relative h-36 w-24 shrink-0 overflow-hidden rounded">
          {book.thumbnailUrl ? (
            <Image
              src={book.thumbnailUrl}
              alt={book.title}
              fill
              className="object-cover"
              sizes="96px"
              unoptimized={book.thumbnailUrl.includes('placehold.co')}
            />
          ) : (
            <div className="text-muted-foreground flex h-full w-full items-center justify-center text-xs">
              No Image
            </div>
          )}
        </div>
        <div className="flex flex-1 flex-col justify-center">
          <h1 className="text-xl leading-tight font-bold">{book.title}</h1>
          <p className="text-muted-foreground mt-1">{book.author}</p>
          <p className="text-muted-foreground mt-2 text-xs">
            ISBN: {book.isbn}
          </p>
        </div>
      </div>

      {/* 액션 버튼 */}
      <div className="grid grid-cols-2 gap-3">
        <Button className="h-12" asChild>
          <Link href={`/books/${book.id}/log`}>
            <BookOpen className="mr-2 h-4 w-4" />
            독서 기록하기
          </Link>
        </Button>
        <Button variant="outline" className="h-12" asChild>
          <Link href={`/books/${book.id}/recommend`}>
            <Plus className="mr-2 h-4 w-4" />
            모임에 추천
          </Link>
        </Button>
      </div>

      {/* 모임원 독서 현황 (Placeholder) */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Users className="h-4 w-4" />
            모임원들의 독서 현황
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center gap-3 py-4">
            <p className="text-muted-foreground text-sm">
              이 책을 읽고 있는 모임원이 없습니다
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
