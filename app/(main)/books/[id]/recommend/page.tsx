'use client';

import { Check, Users } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { use, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useBook } from '@/lib/hooks/use-books';
import { useMyGroups } from '@/lib/hooks/use-groups';
import { useAddCandidate } from '@/lib/hooks/use-votes';
import { cn } from '@/lib/utils';

interface RecommendPageProps {
  params: Promise<{ id: string }>;
}

export default function RecommendPage({ params }: RecommendPageProps) {
  const { id: bookId } = use(params);
  const { data: book, isLoading: isBookLoading } = useBook(bookId);
  const { data: groups = [], isLoading: isGroupsLoading } = useMyGroups();
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const { mutate: addCandidate, isPending } = useAddCandidate(
    selectedGroupId || ''
  );

  const handleSubmit = () => {
    if (!selectedGroupId || !bookId) return;

    addCandidate(bookId, {
      onSuccess: () => {
        setIsSubmitted(true);
      },
    });
  };

  if (isBookLoading || isGroupsLoading) {
    return (
      <div className="space-y-4 p-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
      </div>
    );
  }

  if (!book) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 p-8">
        <p className="text-muted-foreground">책을 찾을 수 없습니다.</p>
        <Button variant="outline" asChild>
          <Link href="/books">책 검색으로 돌아가기</Link>
        </Button>
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 p-8">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
          <Check className="h-8 w-8 text-green-600" />
        </div>
        <h2 className="text-xl font-bold">추천 완료!</h2>
        <p className="text-muted-foreground text-center text-sm">
          모임의 다음 책 후보로 등록되었습니다.
        </p>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href={`/groups/${selectedGroupId}`}>모임으로 이동</Link>
          </Button>
          <Button asChild>
            <Link href="/books">다른 책 찾기</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4">
      {/* 책 정보 */}
      <Card>
        <CardContent className="flex gap-4 p-4">
          <div className="bg-muted relative h-24 w-16 shrink-0 overflow-hidden rounded">
            {book.thumbnailUrl ? (
              <Image
                src={book.thumbnailUrl}
                alt={book.title}
                fill
                className="object-cover"
                sizes="64px"
                unoptimized={book.thumbnailUrl.includes('placehold.co')}
              />
            ) : (
              <div className="text-muted-foreground flex h-full w-full items-center justify-center text-xs">
                No Image
              </div>
            )}
          </div>
          <div className="flex min-w-0 flex-1 flex-col justify-center">
            <h2 className="line-clamp-2 font-bold leading-tight">
              {book.title}
            </h2>
            <p className="text-muted-foreground mt-1 truncate text-sm">
              {book.author}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* 모임 선택 */}
      <div className="space-y-3">
        <h3 className="font-medium">추천할 모임 선택</h3>

        {groups.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-3 py-8">
              <Users className="text-muted-foreground/50 h-10 w-10" />
              <p className="text-muted-foreground text-sm">
                참여 중인 모임이 없습니다
              </p>
              <Button variant="outline" size="sm" asChild>
                <Link href="/groups">모임 참여하기</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {groups.map((group) => (
              <Card
                key={group.id}
                className={cn(
                  'cursor-pointer transition-all',
                  selectedGroupId === group.id
                    ? 'border-primary ring-primary/50 ring-2'
                    : 'hover:bg-accent'
                )}
                onClick={() => setSelectedGroupId(group.id)}
              >
                <CardContent className="flex items-center gap-3 p-4">
                  <div
                    className={cn(
                      'flex h-10 w-10 items-center justify-center rounded-full',
                      selectedGroupId === group.id
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted'
                    )}
                  >
                    <Users className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{group.name}</p>
                  </div>
                  {selectedGroupId === group.id && (
                    <Check className="text-primary h-5 w-5" />
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* 제출 버튼 */}
      {groups.length > 0 && (
        <Button
          className="h-12 w-full"
          disabled={!selectedGroupId || isPending}
          onClick={handleSubmit}
        >
          {isPending ? '추천 중...' : '이 모임에 추천하기'}
        </Button>
      )}
    </div>
  );
}
