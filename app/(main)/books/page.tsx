'use client';

import { Search } from 'lucide-react';
import { useState } from 'react';

import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';

export default function BooksPage() {
  const [query, setQuery] = useState('');
  // TODO: 검색 결과 연동
  const results: unknown[] = [];
  const hasSearched = false;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    // TODO: 검색 API 호출
    console.log('Searching for:', query);
  };

  return (
    <div className="space-y-4 p-4">
      {/* 검색 폼 */}
      <form onSubmit={handleSearch}>
        <div className="relative">
          <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
          <Input
            type="search"
            placeholder="책 제목, 저자로 검색"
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
      ) : results.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12">
            <p className="text-muted-foreground text-sm">
              검색 결과가 없습니다
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">{/* TODO: 검색 결과 카드 목록 */}</div>
      )}
    </div>
  );
}
