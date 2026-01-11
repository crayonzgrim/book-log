'use client';

import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { $insertNodes } from 'lexical';
import { useEffect } from 'react';

import { $createImageNode, ImageNode } from '../nodes/ImageNode';

export const INSERT_IMAGE_COMMAND = 'INSERT_IMAGE_COMMAND';

export function ImagePlugin(): null {
  const [editor] = useLexicalComposerContext();

  useEffect(() => {
    if (!editor.hasNodes([ImageNode])) {
      throw new Error('ImagePlugin: ImageNode not registered on editor');
    }
  }, [editor]);

  return null;
}

export function insertImage(
  editor: ReturnType<typeof useLexicalComposerContext>[0],
  src: string,
  altText: string = ''
) {
  editor.update(() => {
    const imageNode = $createImageNode({ src, altText });
    $insertNodes([imageNode]);
  });
}
