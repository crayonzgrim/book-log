'use client';

import { FileText, Plus } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useGroupPosts } from '@/lib/hooks/use-posts';

import { PostCard } from './PostCard';

interface PostListProps {
  groupId: string;
}

export function PostList({ groupId }: PostListProps) {
  const { data: posts = [], isLoading } = useGroupPosts(groupId);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-8">
        <FileText className="text-muted-foreground/50 h-10 w-10" />
        <p className="text-muted-foreground text-sm">아직 게시글이 없어요</p>
        <Button variant="outline" size="sm" asChild>
          <Link href={`/groups/${groupId}/posts/new`}>
            <Plus className="mr-1 h-4 w-4" />
            첫 게시글 작성하기
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* 새 게시글 작성 버튼 */}
      <div className="flex justify-end">
        <Button size="sm" asChild>
          <Link href={`/groups/${groupId}/posts/new`}>
            <Plus className="mr-1 h-4 w-4" />
            글쓰기
          </Link>
        </Button>
      </div>

      {/* 게시글 목록 */}
      <div className="flex flex-col gap-3">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} groupId={groupId} />
        ))}
      </div>
    </div>
  );
}
