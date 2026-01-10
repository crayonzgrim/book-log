# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Communication

내가 물어보지 않아도 모든 나와의 대화에서 구현에 있어서 궁금하거나 선택이 필요한 등의 문제가 있다면 충분히 질문해도 좋아.

## Project Overview

독서 경험 기반 모임 앱 - 사람들이 책을 어디까지, 왜 읽었는지를 모임 단위로 기록·공유하고 다음에 읽을 책을 합의하는 독서 경험 중심 웹앱.

### Core Features (MVP)

- **독서 경험 기록**: 읽는 중/중단/완독 상태, 진행도(페이지/%), 한 줄 메모
- **모임 기반 공유**: 모든 기록은 Group 단위로만 공유 (개인 공개 피드 없음)
- **다음 책 합의**: 후보 등록 → 좋아요 투표 → 최다 득표 강조

### Intentionally Excluded (MVP)

공개 SNS 피드, 별점 시스템, 외부 연동, 베스트셀러/랭킹, 댓글 커뮤니티

## Development Commands

```bash
# Development
pnpm dev              # Start dev server at http://localhost:3000

# Build & Production
pnpm build            # Production build
pnpm start            # Run production server

# Code Quality
pnpm lint             # Run ESLint
pnpm format           # Format code with Prettier
pnpm format:check     # Check formatting (CI)

# Testing (Playwright E2E)
pnpm test:e2e         # Run E2E tests
pnpm test:e2e:ui      # Run with Playwright UI
```

## Tech Stack

| Category        | Technology                                |
| --------------- | ----------------------------------------- |
| Framework       | Next.js 16 (App Router)                   |
| Language        | TypeScript (strict)                       |
| Styling         | Tailwind CSS v4, shadcn/ui                |
| State           | Zustand (client), TanStack Query (server) |
| API             | REST (Mock API until backend ready)       |
| Testing         | Playwright (E2E)                          |
| Package Manager | pnpm                                      |

## Design Principles

### Responsive & PWA

이 앱은 **웹과 PWA** 모두에서 사용되므로 반응형 디자인이 필수입니다.

- **Mobile-First**: 모바일 기준으로 먼저 디자인하고, 데스크톱으로 확장
- **Breakpoints**: Tailwind 기본값 사용 (`sm:640px`, `md:768px`, `lg:1024px`)
- **Touch-Friendly**: 터치 타겟 최소 44x44px, 적절한 간격 유지
- **PWA Ready**: 오프라인 지원, 앱 설치 가능 (향후 구현)

### UI/UX 가이드

- 모든 인터랙티브 요소는 모바일에서 쉽게 탭 가능해야 함
- 폼 입력 시 키보드가 UI를 가리지 않도록 고려
- 로딩 상태, 에러 상태, 빈 상태 모두 처리
- 스켈레톤 로딩으로 체감 성능 향상

## Project Structure

```
app/
├── (auth)/              # Auth routes (login, verify-otp)
├── (main)/              # Authenticated routes
│   ├── groups/          # Group pages
│   ├── books/           # Book search & detail
│   └── dashboard/       # User dashboard
├── api/                 # API routes (mock endpoints)
├── layout.tsx           # Root layout
└── globals.css          # Tailwind v4 theme

components/
├── ui/                  # shadcn/ui components
└── features/            # Feature-specific components
    ├── auth/
    ├── group/
    ├── book/
    ├── reading-log/
    └── vote/

lib/
├── api/                 # API client & endpoints
├── store/               # Zustand stores
├── hooks/               # Custom hooks (TanStack Query)
└── utils/               # Utility functions

types/                   # TypeScript type definitions
```

## Core Entities

```typescript
// User, Group, Book, ReadingLog, Vote
// See app-mvp.md Section 4 for full schema
```

**ReadingLog Status**: `READING` | `STOPPED` | `FINISHED`
**Progress Type**: `PAGE` | `PERCENT`
**Book Source**: `KYOBO` | `GOOGLE`

## API Endpoints (Backend)

```
Auth:     POST /auth/request-otp, POST /auth/verify-otp
Group:    POST /groups, POST /groups/join, GET /groups/{id}
Book:     GET /books/search?q=
Log:      POST /reading-logs, PUT /reading-logs/{id}, GET /groups/{id}/reading-logs
Vote:     POST /votes, DELETE /votes/{id}
```

## Conventions

### File Naming

- Components: `PascalCase.tsx` (e.g., `ReadingLogCard.tsx`)
- Hooks: `use-*.ts` (e.g., `use-reading-logs.ts`)
- Stores: `*-store.ts` (e.g., `auth-store.ts`)
- Utils: `kebab-case.ts`

### Import Order

1. React/Next.js
2. External libraries
3. `@/components`
4. `@/lib`
5. `@/types`
6. Relative imports

### Component Pattern

```typescript
// Server Component (default) - data fetching
// Client Component - interactivity, hooks, state
'use client'; // Only when needed
```

## Tailwind CSS v4 Notes

- No `tailwind.config.js` - use `@theme` in CSS
- Uses `@import "tailwindcss"` syntax
- Theme customization in `app/globals.css`
- PostCSS plugin: `@tailwindcss/postcss`

## shadcn/ui Setup

```bash
# Add components
pnpm dlx shadcn@latest add button
pnpm dlx shadcn@latest add card
```

Components are copied to `components/ui/` for full customization.

## Path Aliases

```typescript
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/hooks/use-auth';
import type { User } from '@/types';
```

## Git Commit Guide

사용자가 **"커밋 도와줘"** 라고 요청하면:

### 커밋 규칙

1. **커밋은 실행하지 않음** - 사용자가 직접 커밋
2. **최대한 쪼개서 안내** - 파일 단위 또는 논리적 단위로 분리
3. **커밋명은 한글로** - 한글 커밋 메시지 제공
4. **Conventional Commits 형식** 사용

### 커밋 메시지 형식

```
<type>: <한글 설명>

Types:
- feat:     새 기능
- fix:      버그 수정
- docs:     문서 변경
- style:    포맷팅, 세미콜론 등 (코드 변경 없음)
- refactor: 리팩토링
- test:     테스트 추가/수정
- chore:    빌드, 설정 파일 변경
```

### 출력 형식 예시

```
📋 커밋 가이드:

git add ".prettierrc"
→ chore: prettier 설정 추가

git add ".prettierignore"
→ chore: prettier 제외 파일 설정 추가

git add "package.json" "pnpm-lock.yaml"
→ chore: format 스크립트 추가
```

**참고**: 여러 파일은 각각 따옴표로 감싸야 함 (git add "file1" "file2")
