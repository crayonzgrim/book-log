# /feature - Create New Feature

새 기능을 MVP 스펙에 맞게 생성합니다.

## Usage

```
/feature [feature-name]
```

## Process

1. **MVP 검증**: `app-mvp.md`에서 기능 스펙 확인
2. **타입 정의**: `types/` 디렉토리에 타입 추가
3. **Mock 데이터**: `lib/api/mock/` 에 목업 데이터 생성
4. **API 훅**: `lib/hooks/use-[feature].ts` TanStack Query 훅 생성
5. **컴포넌트**: `components/features/[feature]/` 폴더에 컴포넌트 생성
6. **페이지**: `app/` 라우트에 페이지 추가
7. **E2E 테스트**: `e2e/[feature].spec.ts` 테스트 추가

## Example

```
/feature reading-log

→ Creates:
  - types/reading-log.ts
  - lib/api/mock/reading-log.ts
  - lib/hooks/use-reading-logs.ts
  - components/features/reading-log/
  - app/(main)/reading-logs/page.tsx
  - e2e/reading-log.spec.ts
```

## Checklist

- [ ] MVP 스펙과 일치하는가?
- [ ] TypeScript 타입이 완전한가?
- [ ] 한국어 UI 텍스트 사용
- [ ] Server/Client 컴포넌트 분리
- [ ] E2E 테스트 포함
