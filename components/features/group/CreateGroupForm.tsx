'use client';

import { Check, Copy } from 'lucide-react';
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
import { useCreateGroup } from '@/lib/hooks/use-groups';
import type { Group } from '@/types';

export function CreateGroupForm() {
  const [name, setName] = useState('');
  const [createdGroup, setCreatedGroup] = useState<Group | null>(null);
  const [copied, setCopied] = useState(false);

  const { mutate: createGroup, isPending, error } = useCreateGroup();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    createGroup(
      { name },
      {
        onSuccess: (group) => {
          setCreatedGroup(group);
        },
      }
    );
  };

  const handleCopy = async () => {
    if (!createdGroup) return;

    await navigator.clipboard.writeText(createdGroup.inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // 생성 완료 화면
  if (createdGroup) {
    return (
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-xl">모임이 만들어졌어요!</CardTitle>
          <CardDescription>
            초대 코드를 공유해서 멤버를 초대하세요
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center">
            <p className="text-muted-foreground mb-2 text-sm">모임 이름</p>
            <p className="text-lg font-semibold">{createdGroup.name}</p>
          </div>

          <div className="space-y-2">
            <p className="text-muted-foreground text-center text-sm">
              초대 코드
            </p>
            <div className="flex items-center gap-2">
              <div className="bg-muted flex-1 rounded-lg p-4 text-center font-mono text-2xl font-bold tracking-widest">
                {createdGroup.inviteCode}
              </div>
              <Button
                variant="outline"
                size="icon"
                className="h-14 w-14"
                onClick={handleCopy}
              >
                {copied ? (
                  <Check className="h-5 w-5 text-green-500" />
                ) : (
                  <Copy className="h-5 w-5" />
                )}
              </Button>
            </div>
          </div>

          <Button className="h-12 w-full" asChild>
            <a href={`/groups/${createdGroup.id}`}>모임으로 이동</a>
          </Button>
        </CardContent>
      </Card>
    );
  }

  // 생성 폼
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">새 모임 만들기</CardTitle>
        <CardDescription>함께 책을 읽을 모임을 만들어보세요</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">모임 이름</Label>
            <Input
              id="name"
              placeholder="예: 월요일 독서 모임"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoFocus
              className="h-12"
            />
          </div>

          {error && (
            <p className="text-destructive text-sm">
              {error.message || '모임 생성에 실패했습니다.'}
            </p>
          )}

          <Button type="submit" className="h-12 w-full" disabled={isPending}>
            {isPending ? '만드는 중...' : '모임 만들기'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
