'use client';

import { Copy, Check, Users, BookOpen, Vote } from 'lucide-react';
import Link from 'next/link';
import { use, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useGroup } from '@/lib/hooks/use-groups';

interface GroupDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function GroupDetailPage({ params }: GroupDetailPageProps) {
  const { id } = use(params);
  const { data: group, isLoading, error } = useGroup(id);
  const [copied, setCopied] = useState(false);

  const handleCopyCode = async () => {
    if (!group) return;
    await navigator.clipboard.writeText(group.inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isLoading) {
    return (
      <div className="space-y-4 p-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (error || !group) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 p-8">
        <p className="text-muted-foreground">모임을 찾을 수 없습니다.</p>
        <Button variant="outline" asChild>
          <Link href="/groups">모임 목록으로</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4 p-4">
      {/* 모임 헤더 */}
      <div>
        <h2 className="text-xl font-bold">{group.name}</h2>
        <p className="text-muted-foreground mt-1 text-sm">
          멤버 {group.memberCount}명
        </p>
      </div>

      {/* 초대 코드 */}
      <Card>
        <CardContent className="flex items-center justify-between py-4">
          <div>
            <p className="text-muted-foreground text-sm">초대 코드</p>
            <p className="font-mono text-lg font-bold tracking-widest">
              {group.inviteCode}
            </p>
          </div>
          <Button variant="outline" size="icon" onClick={handleCopyCode}>
            {copied ? (
              <Check className="h-4 w-4 text-green-500" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
          </Button>
        </CardContent>
      </Card>

      {/* 탭 콘텐츠 */}
      <Tabs defaultValue="reading" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="reading" className="gap-1">
            <BookOpen className="h-4 w-4" />
            <span className="hidden sm:inline">독서 현황</span>
          </TabsTrigger>
          <TabsTrigger value="vote" className="gap-1">
            <Vote className="h-4 w-4" />
            <span className="hidden sm:inline">다음 책</span>
          </TabsTrigger>
          <TabsTrigger value="members" className="gap-1">
            <Users className="h-4 w-4" />
            <span className="hidden sm:inline">멤버</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="reading" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">모임원들의 독서 현황</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center gap-3 py-4">
                <BookOpen className="text-muted-foreground/50 h-10 w-10" />
                <p className="text-muted-foreground text-sm">
                  아직 독서 기록이 없어요
                </p>
                <Button variant="outline" size="sm" asChild>
                  <Link href="/books">책 검색하기</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="vote" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">다음에 읽을 책 투표</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center gap-3 py-4">
                <Vote className="text-muted-foreground/50 h-10 w-10" />
                <p className="text-muted-foreground text-sm">
                  등록된 후보 책이 없어요
                </p>
                <Button variant="outline" size="sm" asChild>
                  <Link href="/books">책 추천하기</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="members" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                멤버 ({group.memberCount}명)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {group.members.map((member) => (
                  <li key={member.id} className="flex items-center gap-3">
                    <div className="bg-muted flex h-10 w-10 items-center justify-center rounded-full font-medium">
                      {member.email.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-sm">{member.email}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
