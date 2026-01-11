'use client';

import { BookOpen } from 'lucide-react';
import Link from 'next/link';

import { ReadingLogCard } from '@/components/features/reading-log/ReadingLogCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useMyReadingLogs } from '@/lib/hooks/use-reading-logs';

export default function MyBooksPage() {
  const { data: logs = [], isLoading } = useMyReadingLogs();

  const readingBooks = logs.filter((log) => log.status === 'READING');
  const finishedBooks = logs.filter((log) => log.status === 'FINISHED');
  const stoppedBooks = logs.filter((log) => log.status === 'STOPPED');

  if (isLoading) {
    return (
      <div className="space-y-4 p-4">
        <Skeleton className="h-10 w-full" />
        <div className="flex flex-col gap-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4">
      <Tabs defaultValue="reading" className="w-full">
        <TabsList className="mb-2 grid w-full grid-cols-3">
          <TabsTrigger value="reading">
            읽는 중 {readingBooks.length > 0 && `(${readingBooks.length})`}
          </TabsTrigger>
          <TabsTrigger value="finished">
            완독 {finishedBooks.length > 0 && `(${finishedBooks.length})`}
          </TabsTrigger>
          <TabsTrigger value="stopped">
            중단 {stoppedBooks.length > 0 && `(${stoppedBooks.length})`}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="reading" className="mt-6">
          {readingBooks.length === 0 ? (
            <EmptyState message="읽고 있는 책이 없어요" />
          ) : (
            <div className="flex flex-col gap-4">
              {readingBooks.map((log) => (
                <ReadingLogCard key={log.id} log={log} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="finished" className="mt-6">
          {finishedBooks.length === 0 ? (
            <EmptyState message="완독한 책이 없어요" />
          ) : (
            <div className="flex flex-col gap-4">
              {finishedBooks.map((log) => (
                <ReadingLogCard key={log.id} log={log} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="stopped" className="mt-6">
          {stoppedBooks.length === 0 ? (
            <EmptyState message="중단한 책이 없어요" />
          ) : (
            <div className="flex flex-col gap-4">
              {stoppedBooks.map((log) => (
                <ReadingLogCard key={log.id} log={log} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-3 py-12">
        <BookOpen className="text-muted-foreground/50 h-12 w-12" />
        <p className="text-muted-foreground text-sm">{message}</p>
        <Button variant="outline" size="sm" asChild>
          <Link href="/books">책 검색하기</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
