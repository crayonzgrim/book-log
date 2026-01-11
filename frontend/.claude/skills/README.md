# Project Skills

이 프로젝트에서 사용 가능한 Claude Code 스킬 목록입니다.

## Available Skills

| Command                    | Description                                                         |
| -------------------------- | ------------------------------------------------------------------- |
| `/setup [phase]`           | 프로젝트 초기 설정 (deps, structure, types, providers, shadcn, e2e) |
| `/feature [name]`          | 새 기능 생성 (MVP 스펙 기반 풀스택)                                 |
| `/component [type] [name]` | 컴포넌트 생성 (ui, feature)                                         |
| `/api [entity] [ops...]`   | Mock API 엔드포인트 및 TanStack Query 훅 생성                       |
| `/e2e [action] [target]`   | Playwright E2E 테스트 생성/실행                                     |

## Quick Start

```bash
# 1. 프로젝트 초기 설정
/setup all

# 2. 기능 개발
/feature reading-log

# 3. 테스트 작성 및 실행
/e2e create reading-log
/e2e run
```

## Development Flow

```
/setup deps → /setup structure → /setup types
    ↓
/feature [name] (types → mock → hooks → components → pages)
    ↓
/e2e create [name] → /e2e run
```
