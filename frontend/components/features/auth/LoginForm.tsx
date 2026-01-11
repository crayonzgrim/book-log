'use client';

import { useRouter } from 'next/navigation';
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
import { useRequestOtp } from '@/lib/hooks/use-auth';

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const { mutate: requestOtp, isPending, error } = useRequestOtp();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim()) return;

    requestOtp(
      { email },
      {
        onSuccess: () => {
          router.push(`/verify-otp?email=${encodeURIComponent(email)}`);
        },
      }
    );
  };

  return (
    <Card>
      <CardHeader className="space-y-1">
        <CardTitle className="text-xl">로그인</CardTitle>
        <CardDescription>
          이메일을 입력하면 인증 코드를 보내드려요
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">이메일</Label>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              autoFocus
              className="h-12"
            />
          </div>

          {error && (
            <p className="text-destructive text-sm">
              {error.message || '오류가 발생했습니다. 다시 시도해주세요.'}
            </p>
          )}

          <Button type="submit" className="h-12 w-full" disabled={isPending}>
            {isPending ? '전송 중...' : '인증 코드 받기'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
