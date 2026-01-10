import type { ReactNode } from 'react';

import { BottomNav } from '@/components/features/layout/BottomNav';
import { Header } from '@/components/features/layout/Header';

interface MainLayoutProps {
  children: ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="bg-background flex min-h-svh flex-col">
      <Header />
      <main className="flex-1 pb-20">{children}</main>
      <BottomNav />
    </div>
  );
}
