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
import { useJoinGroup } from '@/lib/hooks/use-groups';

export function JoinGroupForm() {
  const [inviteCode, setInviteCode] = useState('');
  const { mutate: joinGroup, isPending, error } = useJoinGroup();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteCode.trim()) return;

    joinGroup({ inviteCode: inviteCode.trim().toUpperCase() });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // 대문자로 변환하고 영숫자만 허용
    const value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    setInviteCode(value);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">모임 참여하기</CardTitle>
        <CardDescription>
          초대 코드를 입력해서 모임에 참여하세요
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="inviteCode">초대 코드</Label>
            <Input
              id="inviteCode"
              placeholder="예: ABC123"
              value={inviteCode}
              onChange={handleChange}
              required
              autoFocus
              maxLength={8}
              className="h-12 text-center font-mono text-lg tracking-widest uppercase"
            />
          </div>

          {error && (
            <p className="text-destructive text-sm">
              {error.message || '유효하지 않은 초대 코드입니다.'}
            </p>
          )}

          <Button type="submit" className="h-12 w-full" disabled={isPending}>
            {isPending ? '참여 중...' : '모임 참여하기'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
