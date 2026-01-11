'use client';

import { LinkPlugin as LexicalLinkPlugin } from '@lexical/react/LexicalLinkPlugin';

const URL_REGEX =
  /((https?:\/\/(www\.)?)|(www\.))[-a-zA-Z0-9@:%._+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_+.~#?&//=]*)/;

function validateUrl(url: string): boolean {
  return URL_REGEX.test(url);
}

export function LinkPlugin() {
  return <LexicalLinkPlugin validateUrl={validateUrl} />;
}
