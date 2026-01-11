'use client';

import { ArrowLeft, BookOpen, Calendar, Trash2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useDeletePost, usePost } from '@/lib/hooks/use-posts';

export default function PostDetailPage() {
  const params = useParams<{ id: string; postId: string }>();
  const router = useRouter();
  const { id: groupId, postId } = params;

  const { data: post, isLoading } = usePost(postId);
  const deletePost = useDeletePost();

  const handleDelete = () => {
    if (confirm('정말 이 게시글을 삭제하시겠습니까?')) {
      deletePost.mutate(postId, {
        onSuccess: () => {
          router.push(`/groups/${groupId}?tab=posts`);
        },
      });
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Skeleton className="h-10 w-10 rounded-full" />
          <Skeleton className="h-6 w-32" />
        </div>
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="flex flex-col items-center gap-4 py-12">
        <p className="text-muted-foreground">게시글을 찾을 수 없습니다.</p>
        <Button variant="outline" asChild>
          <Link href={`/groups/${groupId}?tab=posts`}>목록으로</Link>
        </Button>
      </div>
    );
  }

  const isReview = post.type === 'REVIEW';
  const formattedDate = new Date(post.createdAt).toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // content에서 텍스트 추출
  let contentText = '';
  try {
    const contentJson = JSON.parse(post.content);
    if (contentJson.content) {
      contentText = contentJson.content
        .map((block: { content?: { text?: string }[] }) =>
          block.content?.map((c) => c.text).join('') || ''
        )
        .join('\n\n');
    }
  } catch {
    contentText = post.content;
  }

  return (
    <div className="flex flex-col gap-6 pb-8">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" asChild>
            <Link href={`/groups/${groupId}?tab=posts`}>
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <Badge variant={isReview ? 'default' : 'secondary'}>
            {isReview ? '독후감' : '일반'}
          </Badge>
        </div>

        {/* TODO: 본인 게시글인 경우만 삭제 버튼 표시 */}
        <Button
          variant="ghost"
          size="icon"
          className="text-destructive"
          onClick={handleDelete}
          disabled={deletePost.isPending}
        >
          <Trash2 className="h-5 w-5" />
        </Button>
      </div>

      {/* 책 정보 (독후감인 경우) */}
      {isReview && post.book && (
        <Card>
          <CardContent className="flex gap-3 p-3">
            <div className="bg-muted relative h-20 w-14 shrink-0 overflow-hidden rounded">
              {post.book.thumbnailUrl ? (
                <Image
                  src={post.book.thumbnailUrl}
                  alt={post.book.title}
                  fill
                  className="object-cover"
                  sizes="56px"
                  unoptimized={post.book.thumbnailUrl.includes('placehold.co')}
                />
              ) : (
                <div className="text-muted-foreground flex h-full w-full items-center justify-center">
                  <BookOpen className="h-6 w-6" />
                </div>
              )}
            </div>
            <div className="flex flex-1 flex-col justify-center gap-1">
              <h4 className="text-sm font-medium">{post.book.title}</h4>
              <p className="text-muted-foreground text-xs">{post.book.author}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 제목 */}
      <h1 className="text-xl font-bold leading-tight">{post.title}</h1>

      {/* 작성자 정보 */}
      <div className="flex items-center gap-4 border-b pb-4">
        <Avatar className="h-10 w-10">
          <AvatarFallback>
            {post.user.email.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="flex flex-col">
          <span className="text-sm font-medium">
            {post.user.email.split('@')[0]}
          </span>
          <div className="text-muted-foreground flex items-center gap-1 text-xs">
            <Calendar className="h-3 w-3" />
            {formattedDate}
          </div>
        </div>
      </div>

      {/* 본문 */}
      <div className="prose prose-sm max-w-none">
        {contentText.split('\n\n').map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
    </div>
  );
}
