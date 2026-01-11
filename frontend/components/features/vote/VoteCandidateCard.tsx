'use client';

import { Heart } from 'lucide-react';
import Image from 'next/image';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { BookWithVotes } from '@/types';

interface VoteCandidateCardProps {
  candidate: BookWithVotes;
  rank: number;
  isTopRanked: boolean;
  onVote: () => void;
  onUnvote: () => void;
  isVoting?: boolean;
}

export function VoteCandidateCard({
  candidate,
  rank,
  isTopRanked,
  onVote,
  onUnvote,
  isVoting,
}: VoteCandidateCardProps) {
  const handleToggleVote = () => {
    if (candidate.hasUserVoted) {
      onUnvote();
    } else {
      onVote();
    }
  };

  return (
    <Card
      className={cn(
        'transition-all',
        isTopRanked && 'ring-primary/50 border-primary ring-2'
      )}
    >
      <CardContent className="flex gap-4 p-4">
        {/* 순위 */}
        <div
          className={cn(
            'flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-bold',
            isTopRanked
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted text-muted-foreground'
          )}
        >
          {rank}
        </div>

        {/* 책 썸네일 */}
        <div className="bg-muted relative h-20 w-14 shrink-0 overflow-hidden rounded">
          {candidate.thumbnailUrl ? (
            <Image
              src={candidate.thumbnailUrl}
              alt={candidate.title}
              fill
              className="object-cover"
              sizes="56px"
              unoptimized={candidate.thumbnailUrl.includes('placehold.co')}
            />
          ) : (
            <div className="text-muted-foreground flex h-full w-full items-center justify-center text-xs">
              No Image
            </div>
          )}
        </div>

        {/* 책 정보 */}
        <div className="flex min-w-0 flex-1 flex-col justify-center">
          <h3 className="line-clamp-1 font-medium leading-tight">
            {candidate.title}
          </h3>
          <p className="text-muted-foreground truncate text-sm">
            {candidate.author}
          </p>
          <p className="text-muted-foreground mt-1 text-xs">
            {candidate.voteCount}명이 투표
          </p>
        </div>

        {/* 투표 버튼 */}
        <Button
          variant={candidate.hasUserVoted ? 'default' : 'outline'}
          size="icon"
          className="h-10 w-10 shrink-0"
          onClick={handleToggleVote}
          disabled={isVoting}
        >
          <Heart
            className={cn(
              'h-5 w-5',
              candidate.hasUserVoted && 'fill-current'
            )}
          />
        </Button>
      </CardContent>
    </Card>
  );
}
