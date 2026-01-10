import type { ReactNode } from 'react';

interface AuthLayoutProps {
  children: ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="bg-background flex min-h-svh flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold tracking-tight">북로그</h1>
          <p className="text-muted-foreground mt-2 text-sm">
            함께 읽고, 기록하고, 합의하는 독서 모임
          </p>
        </div>
        {children}
      </div>
    </div>
  );
}
