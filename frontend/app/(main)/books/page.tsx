'use client';

import { Search } from 'lucide-react';
import { useState } from 'react';

import { BookCard } from '@/components/features/book/BookCard';
import { BookCardSkeleton } from '@/components/features/book/BookCardSkeleton';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useSearchBooks } from '@/lib/hooks/use-books';

export default function BooksPage() {
  const [query, setQuery] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const { data, isLoading, isFetching } = useSearchBooks({
    query: searchQuery,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim().length >= 2) {
      setSearchQuery(query.trim());
    }
  };

  const hasSearched = searchQuery.length > 0;
  const books = data?.books || [];

  return (
    <div className="space-y-4 p-4">
      {/* 검색 폼 */}
      <form onSubmit={handleSearch}>
        <div className="relative">
          <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
          <Input
            type="search"
            placeholder="책 제목, 저자로 검색 (2글자 이상)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-12 pl-10"
          />
        </div>
      </form>

      {/* 검색 결과 */}
      {!hasSearched ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12">
            <Search className="text-muted-foreground/50 h-12 w-12" />
            <div className="text-center">
              <p className="font-medium">책을 검색해보세요</p>
              <p className="text-muted-foreground mt-1 text-sm">
                읽고 있는 책을 찾아 독서 기록을 남겨보세요
              </p>
            </div>
          </CardContent>
        </Card>
      ) : isLoading || isFetching ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <BookCardSkeleton key={i} />
          ))}
        </div>
      ) : books.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12">
            <p className="text-muted-foreground text-sm">
              &quot;{searchQuery}&quot;에 대한 검색 결과가 없습니다
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          <p className="text-muted-foreground text-sm">
            {data?.total}권의 책을 찾았습니다
          </p>
          {books.map((book) => (
            <BookCard key={book.id} book={book} href={`/books/${book.id}`} />
          ))}
        </div>
      )}
    </div>
  );
}
