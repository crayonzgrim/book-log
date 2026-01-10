'use client';

import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useCreateReadingLog } from '@/lib/hooks/use-reading-logs';
import type { Book, ProgressType, ReadingStatus } from '@/types';

interface ReadingLogFormProps {
  book: Book;
  groupId?: string;
}

const STATUS_OPTIONS: { value: ReadingStatus; label: string; emoji: string }[] = [
  { value: 'READING', label: '읽는 중', emoji: '📖' },
  { value: 'FINISHED', label: '완독', emoji: '✅' },
  { value: 'STOPPED', label: '중단', emoji: '⏸️' },
];

export function ReadingLogForm({ book, groupId }: ReadingLogFormProps) {
  const [status, setStatus] = useState<ReadingStatus>('READING');
  const [progressType, setProgressType] = useState<ProgressType>('PERCENT');
  const [progressValue, setProgressValue] = useState('');
  const [memo, setMemo] = useState('');

  const { mutate: createLog, isPending, error } = useCreateReadingLog();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    createLog({
      bookId: book.id,
      groupId: groupId || '',
      status,
      progressType,
      progressValue: parseInt(progressValue, 10) || 0,
      memo,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">독서 기록</CardTitle>
        <CardDescription>
          <span className="font-medium text-foreground">{book.title}</span>
          <span className="text-muted-foreground"> · {book.author}</span>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 상태 선택 */}
          <div className="space-y-2">
            <Label>읽기 상태</Label>
            <div className="grid grid-cols-3 gap-2">
              {STATUS_OPTIONS.map((option) => (
                <Button
                  key={option.value}
                  type="button"
                  variant={status === option.value ? 'default' : 'outline'}
                  className="h-auto flex-col gap-1 py-3"
                  onClick={() => setStatus(option.value)}
                >
                  <span className="text-lg">{option.emoji}</span>
                  <span className="text-xs">{option.label}</span>
                </Button>
              ))}
            </div>
          </div>

          {/* 진행도 */}
          <div className="space-y-2">
            <Label>진행도</Label>
            <Tabs
              value={progressType}
              onValueChange={(v) => setProgressType(v as ProgressType)}
            >
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="PERCENT">퍼센트 (%)</TabsTrigger>
                <TabsTrigger value="PAGE">페이지</TabsTrigger>
              </TabsList>
            </Tabs>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                placeholder={progressType === 'PERCENT' ? '0' : '0'}
                value={progressValue}
                onChange={(e) => setProgressValue(e.target.value)}
                min={0}
                max={progressType === 'PERCENT' ? 100 : undefined}
                className="h-12"
              />
              <span className="shrink-0 text-muted-foreground">
                {progressType === 'PERCENT' ? '%' : '페이지'}
              </span>
            </div>
          </div>

          {/* 메모 */}
          <div className="space-y-2">
            <Label htmlFor="memo">한 줄 메모 (선택)</Label>
            <Input
              id="memo"
              placeholder="이 책에 대한 생각을 간단히 적어보세요"
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              maxLength={100}
              className="h-12"
            />
          </div>

          {error && (
            <p className="text-sm text-destructive">
              {error.message || '기록 저장에 실패했습니다.'}
            </p>
          )}

          <Button type="submit" className="h-12 w-full" disabled={isPending}>
            {isPending ? '저장 중...' : '기록 저장하기'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
