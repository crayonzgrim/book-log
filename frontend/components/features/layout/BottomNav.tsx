'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, Home, Search, Users } from 'lucide-react';

import { cn } from '@/lib/utils';

const navItems = [
  { href: '/dashboard', label: '홈', icon: Home },
  { href: '/groups', label: '모임', icon: Users },
  { href: '/books', label: '책 검색', icon: Search },
  { href: '/my-books', label: '내 책장', icon: BookOpen },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="bg-background pb-safe fixed bottom-0 left-1/2 z-50 w-full max-w-[768px] -translate-x-1/2 border-t">
      <div className="flex h-16 items-center justify-around">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname.startsWith(href);

          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex min-w-[64px] flex-col items-center gap-1 px-3 py-2',
                isActive
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Icon className="h-5 w-5" />
              <span className="text-xs font-medium">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
