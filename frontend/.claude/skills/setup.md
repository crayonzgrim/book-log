# /setup - Project Setup

프로젝트 초기 설정을 수행합니다.

## Usage

```
/setup [phase]
```

## Phases

### deps

필수 의존성 설치

```bash
# State Management
pnpm add zustand @tanstack/react-query

# UI
pnpm dlx shadcn@latest init

# Form & Validation
pnpm add zod react-hook-form @hookform/resolvers

# Utilities
pnpm add clsx tailwind-merge

# Testing
pnpm add -D @playwright/test
```

### structure

디렉토리 구조 생성

```
components/
├── ui/
└── features/
    ├── auth/
    ├── group/
    ├── book/
    ├── reading-log/
    └── vote/

lib/
├── api/
│   └── mock/
├── store/
├── hooks/
└── utils/

types/

e2e/
```

### types

MVP 엔티티 타입 정의

```typescript
// types/index.ts
export * from './user';
export * from './group';
export * from './book';
export * from './reading-log';
export * from './vote';
```

### providers

Provider 설정 (QueryClient, 등)

```typescript
// components/providers.tsx
"use client"

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient();

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
```

### shadcn

shadcn/ui 기본 컴포넌트 설치

```bash
pnpm dlx shadcn@latest add button card input label
pnpm dlx shadcn@latest add dialog dropdown-menu
pnpm dlx shadcn@latest add form toast
```

### e2e

Playwright 설정

```bash
pnpm exec playwright install
```

## Full Setup

```
/setup all
```

모든 phase를 순서대로 실행

## Checklist

- [ ] pnpm install 완료
- [ ] shadcn/ui 초기화
- [ ] 디렉토리 구조 생성
- [ ] TypeScript 타입 정의
- [ ] Provider 설정
- [ ] Playwright 설치
- [ ] 기본 컴포넌트 추가
