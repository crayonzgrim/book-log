'use client';

import { BookOpen, FileText } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import type { PostWithUser } from '@/types';

interface PostCardProps {
  post: PostWithUser;
  groupId: string;
}

export function PostCard({ post, groupId }: PostCardProps) {
  const isReview = post.type === 'REVIEW';
  const formattedDate = new Date(post.createdAt).toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  // content에서 첫 번째 텍스트 추출 (preview용)
  let previewText = '';
  try {
    const contentJson = JSON.parse(post.content);
    if (contentJson.content?.[0]?.content?.[0]?.text) {
      previewText = contentJson.content[0].content[0].text;
    }
  } catch {
    previewText = '';
  }

  return (
    <Link href={`/groups/${groupId}/posts/${post.id}`}>
      <Card className="transition-shadow hover:shadow-md">
        <CardContent className="p-4">
          <div className="flex gap-3">
            {/* 책 썸네일 (리뷰인 경우) */}
            {isReview && post.book && (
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
            )}

            {/* 게시글 정보 */}
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              {/* 타입 배지 */}
              <div className="flex items-center gap-2">
                <Badge
                  variant={isReview ? 'default' : 'secondary'}
                  className="h-5 text-[10px]"
                >
                  {isReview ? (
                    <>
                      <BookOpen className="mr-1 h-3 w-3" />
                      독후감
                    </>
                  ) : (
                    <>
                      <FileText className="mr-1 h-3 w-3" />
                      일반
                    </>
                  )}
                </Badge>
                {isReview && post.book && (
                  <span className="text-muted-foreground line-clamp-1 text-xs">
                    {post.book.title}
                  </span>
                )}
              </div>

              {/* 제목 */}
              <h3 className="line-clamp-1 text-sm font-medium leading-tight">
                {post.title}
              </h3>

              {/* 본문 미리보기 */}
              {previewText && (
                <p className="text-muted-foreground line-clamp-2 text-xs">
                  {previewText}
                </p>
              )}

              {/* 작성자 및 날짜 */}
              <div className="mt-auto flex items-center gap-2">
                <Avatar className="h-5 w-5">
                  <AvatarFallback className="text-[10px]">
                    {post.user.email.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="text-muted-foreground text-xs">
                  {post.user.email.split('@')[0]}
                </span>
                <span className="text-muted-foreground text-xs">·</span>
                <span className="text-muted-foreground text-xs">
                  {formattedDate}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
