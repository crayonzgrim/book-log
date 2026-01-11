# /e2e - E2E Test Management

Playwright E2E 테스트를 생성하고 실행합니다.

## Usage

```
/e2e [action] [target]
```

## Actions

### create

새 E2E 테스트 파일 생성

```
/e2e create auth
/e2e create reading-log
```

### run

테스트 실행

```
/e2e run           # 모든 테스트
/e2e run auth      # 특정 테스트
```

### ui

Playwright UI 모드로 실행

```
/e2e ui
```

## Test Template

```typescript
// e2e/[feature].spec.ts
import { test, expect } from '@playwright/test';

test.describe('[Feature Name]', () => {
  test.beforeEach(async ({ page }) => {
    // 로그인 등 공통 설정
    await page.goto('/');
  });

  test('should display [expected behavior]', async ({ page }) => {
    // Arrange
    await page.goto('/[route]');

    // Act
    await page.getByRole('button', { name: '버튼명' }).click();

    // Assert
    await expect(page.getByText('예상 텍스트')).toBeVisible();
  });
});
```

## Critical User Flows

### Auth Flow

```typescript
test('Email OTP 로그인', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('이메일').fill('test@example.com');
  await page.getByRole('button', { name: 'OTP 요청' }).click();

  // Mock OTP verification
  await page.getByLabel('인증코드').fill('123456');
  await page.getByRole('button', { name: '로그인' }).click();

  await expect(page).toHaveURL('/dashboard');
});
```

### Group Flow

```typescript
test('모임 생성', async ({ page }) => {
  await page.goto('/groups/new');
  await page.getByLabel('모임 이름').fill('독서 모임');
  await page.getByRole('button', { name: '생성' }).click();

  await expect(page.getByText('독서 모임')).toBeVisible();
});
```

### Reading Log Flow

```typescript
test('독서 기록 추가', async ({ page }) => {
  await page.goto('/groups/1');
  await page.getByRole('button', { name: '책 추가' }).click();

  // 책 검색 및 선택
  await page.getByPlaceholder('책 검색').fill('클린 코드');
  await page.getByText('클린 코드').first().click();

  // 독서 상태 설정
  await page.getByLabel('읽는 중').check();
  await page.getByLabel('진행도').fill('50');
  await page.getByRole('button', { name: '저장' }).click();

  await expect(page.getByText('50%')).toBeVisible();
});
```

## Commands

```bash
# 모든 테스트 실행
pnpm test:e2e

# UI 모드
pnpm test:e2e:ui

# 특정 파일만
pnpm test:e2e e2e/auth.spec.ts

# 디버그 모드
pnpm test:e2e --debug

# 리포트 보기
pnpm exec playwright show-report
```

## Best Practices

- 한글 UI 텍스트 그대로 사용 (getByText, getByRole)
- 테스트 간 독립성 유지
- Mock API 활용으로 백엔드 의존성 제거
- 스크린샷/비디오 활용으로 디버깅 용이하게
