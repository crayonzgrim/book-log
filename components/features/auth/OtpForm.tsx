'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useRequestOtp, useVerifyOtp } from '@/lib/hooks/use-auth';

const OTP_LENGTH = 6;

export function OtpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get('email') || '';

  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const { mutate: verifyOtp, isPending, error } = useVerifyOtp();
  const { mutate: resendOtp, isPending: isResending } = useRequestOtp();

  useEffect(() => {
    if (!email) {
      router.push('/login');
    }
  }, [email, router]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];

    if (value.length > 1) {
      // 붙여넣기 처리
      const digits = value.slice(0, OTP_LENGTH - index).split('');
      digits.forEach((digit, i) => {
        if (index + i < OTP_LENGTH) {
          newOtp[index + i] = digit;
        }
      });
      setOtp(newOtp);

      const nextIndex = Math.min(index + digits.length, OTP_LENGTH - 1);
      inputRefs.current[nextIndex]?.focus();
    } else {
      newOtp[index] = value;
      setOtp(newOtp);

      if (value && index < OTP_LENGTH - 1) {
        inputRefs.current[index + 1]?.focus();
      }
    }

    // 자동 제출
    const fullOtp = newOtp.join('');
    if (fullOtp.length === OTP_LENGTH) {
      verifyOtp({ email, code: fullOtp });
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleResend = () => {
    resendOtp({ email });
    setOtp(Array(OTP_LENGTH).fill(''));
    inputRefs.current[0]?.focus();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length === OTP_LENGTH) {
      verifyOtp({ email, code });
    }
  };

  if (!email) return null;

  return (
    <Card>
      <CardHeader className="space-y-1">
        <CardTitle className="text-xl">인증 코드 입력</CardTitle>
        <CardDescription>
          <span className="text-foreground font-medium">{email}</span>
          <br />
          으로 전송된 {OTP_LENGTH}자리 코드를 입력해주세요
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex justify-center gap-2">
            {otp.map((digit, index) => (
              <Input
                key={index}
                ref={(el) => {
                  inputRefs.current[index] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={OTP_LENGTH}
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                className="h-14 w-12 text-center text-xl font-semibold"
                disabled={isPending}
              />
            ))}
          </div>

          {error && (
            <p className="text-destructive text-center text-sm">
              {error.message || '인증 코드가 올바르지 않습니다.'}
            </p>
          )}

          <Button type="submit" className="h-12 w-full" disabled={isPending}>
            {isPending ? '확인 중...' : '확인'}
          </Button>

          <div className="flex flex-col items-center gap-2 text-sm">
            <button
              type="button"
              onClick={handleResend}
              disabled={isResending}
              className="text-muted-foreground hover:text-foreground disabled:opacity-50"
            >
              {isResending ? '전송 중...' : '인증 코드 다시 받기'}
            </button>
            <Link
              href="/login"
              className="text-muted-foreground hover:text-foreground"
            >
              다른 이메일로 로그인
            </Link>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
