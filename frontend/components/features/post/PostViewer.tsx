'use client';

import { LexicalComposer } from '@lexical/react/LexicalComposer';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { LexicalErrorBoundary } from '@lexical/react/LexicalErrorBoundary';
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin';
import { HeadingNode, QuoteNode } from '@lexical/rich-text';
import { ListNode, ListItemNode } from '@lexical/list';
import { LinkNode, AutoLinkNode } from '@lexical/link';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { useEffect } from 'react';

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

interface LoadContentPluginProps {
  content: string;
}

function LoadContentPlugin({ content }: LoadContentPluginProps) {
  const [editor] = useLexicalComposerContext();

  useEffect(() => {
    if (!content) return;

    try {
      const editorState = editor.parseEditorState(content);
      editor.setEditorState(editorState);
    } catch (error) {
      console.error('Failed to parse content:', error);
    }
  }, [editor, content]);

  return null;
}

interface PostViewerProps {
  content: string;
}

export function PostViewer({ content }: PostViewerProps) {
  const initialConfig = {
    namespace: 'PostViewer',
    theme,
    onError,
    editable: false,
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
      <div className="prose prose-sm max-w-none">
        <RichTextPlugin
          contentEditable={
            <ContentEditable className="outline-none" />
          }
          placeholder={null}
          ErrorBoundary={LexicalErrorBoundary}
        />
        <LoadContentPlugin content={content} />
      </div>
    </LexicalComposer>
  );
}
