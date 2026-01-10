import { NextRequest, NextResponse } from 'next/server';

// Mock 책 데이터
const MOCK_BOOKS = [
  {
    id: 'book-1',
    title: '클린 코드',
    author: '로버트 C. 마틴',
    isbn: '9788966260959',
    thumbnailUrl: 'https://placehold.co/120x174/e2e8f0/64748b?text=Clean+Code',
    source: 'KYOBO' as const,
  },
  {
    id: 'book-2',
    title: '리팩터링 2판',
    author: '마틴 파울러',
    isbn: '9791162242742',
    thumbnailUrl: 'https://placehold.co/120x174/e2e8f0/64748b?text=Refactoring',
    source: 'KYOBO' as const,
  },
  {
    id: 'book-3',
    title: '함께 자라기',
    author: '김창준',
    isbn: '9788966262335',
    thumbnailUrl: 'https://placehold.co/120x174/e2e8f0/64748b?text=Agile',
    source: 'KYOBO' as const,
  },
  {
    id: 'book-4',
    title: '오브젝트',
    author: '조영호',
    isbn: '9791158391409',
    thumbnailUrl: 'https://placehold.co/120x174/e2e8f0/64748b?text=Object',
    source: 'KYOBO' as const,
  },
  {
    id: 'book-5',
    title: '이펙티브 타입스크립트',
    author: '댄 밴더캄',
    isbn: '9788966263134',
    thumbnailUrl: 'https://placehold.co/120x174/e2e8f0/64748b?text=TypeScript',
    source: 'KYOBO' as const,
  },
  {
    id: 'book-6',
    title: '모던 자바스크립트 Deep Dive',
    author: '이웅모',
    isbn: '9791158392239',
    thumbnailUrl:
      'https://placehold.co/120x174/e2e8f0/64748b?text=JS+Deep+Dive',
    source: 'KYOBO' as const,
  },
  {
    id: 'book-7',
    title: '도메인 주도 설계',
    author: '에릭 에반스',
    isbn: '9788992939850',
    thumbnailUrl: 'https://placehold.co/120x174/e2e8f0/64748b?text=DDD',
    source: 'KYOBO' as const,
  },
  {
    id: 'book-8',
    title: '데이터 중심 애플리케이션 설계',
    author: '마틴 클레프만',
    isbn: '9791158390983',
    thumbnailUrl: 'https://placehold.co/120x174/e2e8f0/64748b?text=DDIA',
    source: 'KYOBO' as const,
  },
];

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get('q') || '';
  const page = parseInt(searchParams.get('page') || '1', 10);
  const limit = parseInt(searchParams.get('limit') || '10', 10);

  if (!query || query.length < 2) {
    return NextResponse.json({
      books: [],
      total: 0,
      page: 1,
      hasMore: false,
    });
  }

  // Mock: 제목이나 저자에 검색어가 포함된 책 필터링
  const lowerQuery = query.toLowerCase();
  const filtered = MOCK_BOOKS.filter(
    (book) =>
      book.title.toLowerCase().includes(lowerQuery) ||
      book.author.toLowerCase().includes(lowerQuery)
  );

  const start = (page - 1) * limit;
  const end = start + limit;
  const books = filtered.slice(start, end);

  console.log(
    `[Mock] Book search: "${query}" - Found ${filtered.length} books`
  );

  return NextResponse.json({
    books,
    total: filtered.length,
    page,
    hasMore: end < filtered.length,
  });
}
