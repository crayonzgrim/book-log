import { BookOpen, Users, Vote } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';

export default function HomePage() {
  return (
    <div className="bg-background flex min-h-svh flex-col">
      {/* Hero */}
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm space-y-8 text-center">
          {/* 로고 & 타이틀 */}
          <div className="space-y-2">
            <div className="bg-primary mx-auto flex h-16 w-16 items-center justify-center rounded-2xl">
              <BookOpen className="text-primary-foreground h-8 w-8" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight">북로그</h1>
            <p className="text-muted-foreground">
              함께 읽고, 기록하고, 합의하는 독서 모임
            </p>
          </div>

          {/* 기능 소개 */}
          <div className="space-y-4 text-left">
            <FeatureItem
              icon={BookOpen}
              title="독서 경험 기록"
              description="읽는 중, 중단, 완독 상태와 진행도를 기록해요"
            />
            <FeatureItem
              icon={Users}
              title="모임 기반 공유"
              description="모임원들과 독서 기록을 함께 공유해요"
            />
            <FeatureItem
              icon={Vote}
              title="다음 책 합의"
              description="투표로 다음에 읽을 책을 함께 정해요"
            />
          </div>

          {/* CTA */}
          <div className="space-y-3 pt-4">
            <Button className="h-12 w-full" size="lg" asChild>
              <Link href="/login">시작하기</Link>
            </Button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-muted-foreground py-4 text-center text-xs">
        <p>&copy; 2025 북로그. All rights reserved.</p>
      </footer>
    </div>
  );
}

function FeatureItem({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="bg-muted flex h-10 w-10 shrink-0 items-center justify-center rounded-lg">
        <Icon className="text-muted-foreground h-5 w-5" />
      </div>
      <div>
        <h3 className="font-medium">{title}</h3>
        <p className="text-muted-foreground text-sm">{description}</p>
      </div>
    </div>
  );
}
