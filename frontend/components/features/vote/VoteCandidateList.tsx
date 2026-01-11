'use client';

import { Vote } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useUnvote, useVote, useVoteCandidates } from '@/lib/hooks/use-votes';

import { VoteCandidateCard } from './VoteCandidateCard';

interface VoteCandidateListProps {
  groupId: string;
}

export function VoteCandidateList({ groupId }: VoteCandidateListProps) {
  const { data: candidates = [], isLoading } = useVoteCandidates(groupId);
  const { mutate: vote, isPending: isVoting } = useVote(groupId);
  const { mutate: unvote, isPending: isUnvoting } = useUnvote(groupId);

  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-28 w-full" />
      </div>
    );
  }

  if (candidates.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-8">
        <Vote className="text-muted-foreground/50 h-10 w-10" />
        <p className="text-muted-foreground text-sm">등록된 후보 책이 없어요</p>
        <Button variant="outline" size="sm" asChild>
          <Link href="/books">책 추천하기</Link>
        </Button>
      </div>
    );
  }

  const maxVotes = Math.max(...candidates.map((c) => c.voteCount));

  return (
    <div className="space-y-3">
      {candidates.map((candidate, index) => (
        <VoteCandidateCard
          key={candidate.id}
          candidate={candidate}
          rank={index + 1}
          isTopRanked={candidate.voteCount === maxVotes && maxVotes > 0}
          onVote={() => vote(candidate.id)}
          onUnvote={() => unvote(candidate.id)}
          isVoting={isVoting || isUnvoting}
        />
      ))}
    </div>
  );
}
