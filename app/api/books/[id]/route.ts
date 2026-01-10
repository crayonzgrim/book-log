import { NextResponse } from 'next/server';

// Mock 책 데이터
const MOCK_BOOKS: Record<
  string,
  {
    id: string;
    title: string;
    author: string;
    isbn: string;
    thumbnailUrl: string;
    source: 'KYOBO' | 'GOOGLE';
  }
> = {
  'book-1': {
    id: 'book-1',
    title: '클린 코드',
    author: '로버트 C. 마틴',
    isbn: '9788966260959',
    thumbnailUrl: 'https://placehold.co/120x174/e2e8f0/64748b?text=Clean+Code',
    source: 'KYOBO',
  },
  'book-2': {
    id: 'book-2',
    title: '리팩터링 2판',
    author: '마틴 파울러',
    isbn: '9791162242742',
    thumbnailUrl: 'https://placehold.co/120x174/e2e8f0/64748b?text=Refactoring',
    source: 'KYOBO',
  },
  'book-3': {
    id: 'book-3',
    title: '함께 자라기',
    author: '김창준',
    isbn: '9788966262335',
    thumbnailUrl: 'https://placehold.co/120x174/e2e8f0/64748b?text=Agile',
    source: 'KYOBO',
  },
  'book-4': {
    id: 'book-4',
    title: '오브젝트',
    author: '조영호',
    isbn: '9791158391409',
    thumbnailUrl: 'https://placehold.co/120x174/e2e8f0/64748b?text=Object',
    source: 'KYOBO',
  },
  'book-5': {
    id: 'book-5',
    title: '이펙티브 타입스크립트',
    author: '댄 밴더캄',
    isbn: '9788966263134',
    thumbnailUrl: 'https://placehold.co/120x174/e2e8f0/64748b?text=TypeScript',
    source: 'KYOBO',
  },
  'book-6': {
    id: 'book-6',
    title: '모던 자바스크립트 Deep Dive',
    author: '이웅모',
    isbn: '9791158392239',
    thumbnailUrl:
      'https://placehold.co/120x174/e2e8f0/64748b?text=JS+Deep+Dive',
    source: 'KYOBO',
  },
  'book-7': {
    id: 'book-7',
    title: '도메인 주도 설계',
    author: '에릭 에반스',
    isbn: '9788992939850',
    thumbnailUrl: 'https://placehold.co/120x174/e2e8f0/64748b?text=DDD',
    source: 'KYOBO',
  },
  'book-8': {
    id: 'book-8',
    title: '데이터 중심 애플리케이션 설계',
    author: '마틴 클레프만',
    isbn: '9791158390983',
    thumbnailUrl: 'https://placehold.co/120x174/e2e8f0/64748b?text=DDIA',
    source: 'KYOBO',
  },
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const book = MOCK_BOOKS[id];

  if (!book) {
    return NextResponse.json(
      { message: '책을 찾을 수 없습니다.' },
      { status: 404 }
    );
  }

  return NextResponse.json(book);
}
