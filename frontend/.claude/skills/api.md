# /api - Create API Endpoint & Hook

Mock API 엔드포인트와 TanStack Query 훅을 생성합니다.

## Usage

```
/api [entity] [operations...]
```

## Operations

- `list` - GET 목록 조회
- `get` - GET 단일 조회
- `create` - POST 생성
- `update` - PUT 수정
- `delete` - DELETE 삭제

## Example

```
/api reading-log list create update

→ Creates:
  - app/api/reading-logs/route.ts (GET, POST)
  - app/api/reading-logs/[id]/route.ts (PUT)
  - lib/api/mock/reading-log.ts
  - lib/hooks/use-reading-logs.ts
```

## Mock API Template

```typescript
// app/api/[entity]/route.ts
import { NextResponse } from 'next/server';
import { mock[Entity]s } from '@/lib/api/mock/[entity]';

export async function GET(request: Request) {
  await new Promise(r => setTimeout(r, 300)); // Simulate latency

  const { searchParams } = new URL(request.url);
  const groupId = searchParams.get('groupId');

  const filtered = mock[Entity]s.filter(
    item => item.groupId === groupId
  );

  return NextResponse.json(filtered);
}

export async function POST(request: Request) {
  await new Promise(r => setTimeout(r, 300));

  const body = await request.json();
  const newItem = {
    id: crypto.randomUUID(),
    ...body,
    createdAt: new Date().toISOString(),
  };

  return NextResponse.json(newItem, { status: 201 });
}
```

## TanStack Query Hook Template

```typescript
// lib/hooks/use-[entity]s.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { [Entity] } from '@/types';

const QUERY_KEY = '[entity]s';

async function fetch[Entity]s(groupId: string): Promise<[Entity][]> {
  const res = await fetch(`/api/[entity]s?groupId=${groupId}`);
  if (!res.ok) throw new Error('Failed to fetch');
  return res.json();
}

async function create[Entity](data: Create[Entity]Input): Promise<[Entity]> {
  const res = await fetch('/api/[entity]s', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to create');
  return res.json();
}

export function use[Entity]s(groupId: string) {
  return useQuery({
    queryKey: [QUERY_KEY, groupId],
    queryFn: () => fetch[Entity]s(groupId),
    enabled: !!groupId,
  });
}

export function useCreate[Entity]() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: create[Entity],
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
    },
  });
}
```

## Notes

- Mock API는 백엔드 완성 전까지 사용
- 실제 API URL은 환경변수로 관리 예정
- 에러 처리는 TanStack Query의 error 상태 활용
