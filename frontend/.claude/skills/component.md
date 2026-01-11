# /component - Create Component

새 컴포넌트를 생성합니다.

## Usage

```
/component [type] [name]
```

## Types

### ui

shadcn/ui 컴포넌트 추가 또는 커스텀 UI 컴포넌트 생성

```
/component ui Button        # shadcn/ui 추가
/component ui BookCover     # 커스텀 UI 생성
```

### feature

기능별 컴포넌트 생성

```
/component feature reading-log/ReadingLogCard
```

## Process

### For shadcn/ui components:

```bash
pnpm dlx shadcn@latest add [component-name]
```

### For custom components:

1. 컴포넌트 파일 생성
2. 필요시 스토리 또는 테스트 추가
3. index.ts에 export 추가

## Template

```typescript
// components/features/[feature]/[Name].tsx
"use client" // 필요한 경우에만

import { cn } from "@/lib/utils";

interface [Name]Props {
  className?: string;
}

export function [Name]({ className }: [Name]Props) {
  return (
    <div className={cn("", className)}>
      {/* content */}
    </div>
  );
}
```

## Naming Convention

- 파일명: PascalCase.tsx
- 컴포넌트명: PascalCase
- Props 인터페이스: [Name]Props
