'use client';

import Image from 'next/image';
import Link from 'next/link';

import { Card, CardContent } from '@/components/ui/card';
import type { Book } from '@/types';

interface BookCardProps {
  book: Book;
  href?: string;
  onClick?: () => void;
}

export function BookCard({ book, href, onClick }: BookCardProps) {
  const content = (
    <Card
      className="hover:bg-accent cursor-pointer transition-colors"
      onClick={onClick}
    >
      <CardContent className="flex gap-4 p-4">
        <div className="bg-muted relative h-24 w-16 shrink-0 overflow-hidden rounded">
          {book.thumbnailUrl ? (
            <Image
              src={book.thumbnailUrl}
              alt={book.title}
              fill
              className="object-cover"
              sizes="64px"
            />
          ) : (
            <div className="text-muted-foreground flex h-full w-full items-center justify-center text-xs">
              No Image
            </div>
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-center">
          <h3 className="line-clamp-2 leading-tight font-medium">
            {book.title}
          </h3>
          <p className="text-muted-foreground mt-1 truncate text-sm">
            {book.author}
          </p>
        </div>
      </CardContent>
    </Card>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }

  return content;
}
