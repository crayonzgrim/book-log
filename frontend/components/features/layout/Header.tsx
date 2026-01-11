'use client';

import { LogOut } from 'lucide-react';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/lib/store/auth-store';
import { useLogout } from '@/lib/hooks/use-auth';

interface HeaderProps {
  title?: string;
}

export function Header({ title = '북로그' }: HeaderProps) {
  const user = useAuthStore((state) => state.user);
  const logout = useLogout();

  const userInitial = user?.email?.charAt(0).toUpperCase() || 'U';

  return (
    <header className="bg-background sticky top-0 z-40 border-b">
      <div className="flex h-14 items-center justify-between px-4">
        <h1 className="text-lg font-semibold">{title}</h1>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9"
            onClick={logout}
          >
            <LogOut className="h-5 w-5" />
            <span className="sr-only">로그아웃</span>
          </Button>

          <Avatar className="h-8 w-8">
            <AvatarFallback className="text-xs">{userInitial}</AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
}
