'use client';

import type { EditorState } from 'lexical';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';

import { PostEditor } from '@/components/features/post/PostEditor';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function NewPostPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const groupId = params.id;

  const [title, setTitle] = useState('');
  const [editorState, setEditorState] = useState<EditorState | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleEditorChange = (state: EditorState) => {
    setEditorState(state);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !editorState) {
      toast.error('제목과 내용을 입력해주세요.');
      return;
    }

    // EditorState를 JSON으로 직렬화
    const content = JSON.stringify(editorState.toJSON());

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          groupId,
          title: title.trim(),
          content,
        }),
      });

      if (response.ok) {
        toast.success('게시글이 작성되었습니다.');
        router.push(`/groups/${groupId}?tab=posts`);
      } else {
        toast.error('게시글 작성에 실패했습니다.');
      }
    } catch (error) {
      console.error('Failed to create post:', error);
      toast.error('게시글 작성에 실패했습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-4">
      <h1 className="mb-6 text-xl font-bold">새 게시글 작성</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="title">제목</Label>
          <Input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="게시글 제목을 입력하세요"
          />
        </div>

        <div className="space-y-2">
          <Label>내용</Label>
          <PostEditor onChange={handleEditorChange} />
        </div>

        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            disabled={isSubmitting}
          >
            취소
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? '작성 중...' : '게시글 작성'}
          </Button>
        </div>
      </form>
    </div>
  );
}
