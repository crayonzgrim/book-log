'use client';

import { AutoFocusPlugin } from '@lexical/react/LexicalAutoFocusPlugin';
import { LexicalComposer } from '@lexical/react/LexicalComposer';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { LexicalErrorBoundary } from '@lexical/react/LexicalErrorBoundary';
import { HistoryPlugin } from '@lexical/react/LexicalHistoryPlugin';
import { OnChangePlugin } from '@lexical/react/LexicalOnChangePlugin';
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin';
import { ListPlugin } from '@lexical/react/LexicalListPlugin';
import { HeadingNode, QuoteNode } from '@lexical/rich-text';
import { ListNode, ListItemNode } from '@lexical/list';
import { LinkNode, AutoLinkNode } from '@lexical/link';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import type { EditorState } from 'lexical';
import { useEffect } from 'react';

import { EditorToolbar } from './EditorToolbar';
import { LinkPlugin } from './plugins/LinkPlugin';
import { ImagePlugin } from './plugins/ImagePlugin';
import { ImageNode } from './nodes/ImageNode';

const theme = {
  paragraph: 'mb-2 leading-relaxed',
  heading: {
    h1: 'text-3xl font-bold mb-4 mt-6',
    h2: 'text-2xl font-bold mb-3 mt-5',
    h3: 'text-xl font-semibold mb-2 mt-4',
  },
  text: {
    bold: 'font-bold',
    italic: 'italic',
    underline: 'underline',
    strikethrough: 'line-through',
  },
  list: {
    ul: 'list-disc ml-6 mb-2',
    ol: 'list-decimal ml-6 mb-2',
    listitem: 'mb-1',
  },
  quote: 'border-l-4 border-muted-foreground/30 pl-4 italic text-muted-foreground my-4',
  link: 'text-primary underline cursor-pointer hover:text-primary/80',
};

function onError(error: Error) {
  console.error(error);
}

function LoadInitialContentPlugin({ content }: { content?: string }) {
  const [editor] = useLexicalComposerContext();

  useEffect(() => {
    if (!content) return;

    try {
      const editorState = editor.parseEditorState(content);
      editor.setEditorState(editorState);
    } catch (error) {
      console.error('Failed to load initial content:', error);
    }
  }, [editor, content]);

  return null;
}

interface PostEditorProps {
  onChange?: (editorState: EditorState) => void;
  initialContent?: string;
}

export function PostEditor({ onChange, initialContent }: PostEditorProps) {
  const initialConfig = {
    namespace: 'PostEditor',
    theme,
    onError,
    nodes: [
      HeadingNode,
      QuoteNode,
      ListNode,
      ListItemNode,
      LinkNode,
      AutoLinkNode,
      ImageNode,
    ],
  };

  return (
    <LexicalComposer initialConfig={initialConfig}>
      <div className="relative w-full overflow-hidden rounded-lg border bg-background">
        <EditorToolbar />
        <RichTextPlugin
          contentEditable={
            <ContentEditable className="lexical-editor min-h-[300px] p-4 outline-none" />
          }
          placeholder={
            <div className="pointer-events-none absolute left-4 top-[60px] text-muted-foreground">
              내용을 입력하세요...
            </div>
          }
          ErrorBoundary={LexicalErrorBoundary}
        />
        <HistoryPlugin />
        <ListPlugin />
        <LinkPlugin />
        <ImagePlugin />
        <AutoFocusPlugin />
        {initialContent && <LoadInitialContentPlugin content={initialContent} />}
        {onChange && (
          <OnChangePlugin onChange={(editorState) => onChange(editorState)} />
        )}
      </div>
    </LexicalComposer>
  );
}
