'use client';

import type { EditorState } from 'lexical';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';

import { PostEditor } from '@/components/features/post/PostEditor';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { usePost, useUpdatePost } from '@/lib/hooks/use-posts';
import type { PostWithUser } from '@/types';

// 로딩 완료 후 렌더링되는 폼 컴포넌트
function EditPostForm({
  post,
  groupId,
  postId,
}: {
  post: PostWithUser;
  groupId: string;
  postId: string;
}) {
  const router = useRouter();
  const updatePost = useUpdatePost(postId);

  // post.title을 초기값으로 설정 (useEffect 없이)
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const title = (formData.get('title') as string)?.trim();

    if (!title) {
      toast.error('제목을 입력해주세요.');
      return;
    }

    // editorState는 hidden input으로 관리
    const editorContent = formData.get('editorContent') as string;
    const content = editorContent || post.content;

    updatePost.mutate(
      { title, content },
      {
        onSuccess: () => {
          toast.success('게시글이 수정되었습니다.');
          router.push(`/groups/${groupId}/posts/${postId}`);
        },
        onError: () => {
          toast.error('게시글 수정에 실패했습니다.');
        },
      }
    );
  };

  const handleEditorChange = (state: EditorState) => {
    const input = document.getElementById('editorContent') as HTMLInputElement;
    if (input) {
      input.value = JSON.stringify(state.toJSON());
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <input type="hidden" id="editorContent" name="editorContent" />

      <div className="space-y-2">
        <Label htmlFor="title">제목</Label>
        <Input
          id="title"
          name="title"
          type="text"
          defaultValue={post.title}
          placeholder="게시글 제목을 입력하세요"
        />
      </div>

      <div className="space-y-2">
        <Label>내용</Label>
        <PostEditor
          onChange={handleEditorChange}
          initialContent={post.content}
        />
      </div>

      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          disabled={updatePost.isPending}
        >
          취소
        </Button>
        <Button type="submit" disabled={updatePost.isPending}>
          {updatePost.isPending ? '저장 중...' : '저장'}
        </Button>
      </div>
    </form>
  );
}

export default function EditPostPage() {
  const params = useParams<{ id: string; postId: string }>();
  const { id: groupId, postId } = params;

  const { data: post, isLoading } = usePost(postId);

  if (isLoading) {
    return (
      <div className="space-y-4 p-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-10 w-full" />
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

  return (
    <div className="p-4">
      <div className="mb-6 flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link href={`/groups/${groupId}/posts/${postId}`}>
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <h1 className="text-xl font-bold">게시글 수정</h1>
      </div>

      <EditPostForm post={post} groupId={groupId} postId={postId} />
    </div>
  );
}
