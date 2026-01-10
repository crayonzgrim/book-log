# AGENT.md

Agent-specific instructions for automated development workflows in this repository.

## Development Phases

### Phase 1: Foundation Setup

```
1. Install dependencies (shadcn/ui, zustand, @tanstack/react-query)
2. Configure shadcn/ui with Tailwind v4
3. Create base directory structure
4. Setup TypeScript types from MVP entities
5. Configure Playwright
```

### Phase 2: Mock API & State

```
1. Create mock data for all entities
2. Setup API routes in app/api/
3. Configure TanStack Query provider
4. Create Zustand stores (auth, ui)
```

### Phase 3: Feature Implementation

```
Auth → Groups → Books → ReadingLogs → Votes → Dashboard
```

## Agent Workflows

### When Creating a New Feature

1. **Check MVP scope** - Verify feature is in `app-mvp.md`
2. **Create types first** - Add to `types/` directory
3. **Create mock data** - Add to `lib/api/mock/`
4. **Create API hook** - TanStack Query in `lib/hooks/`
5. **Create components** - Feature folder in `components/features/`
6. **Create page** - App Router page in `app/`
7. **Add E2E test** - Playwright test in `e2e/`

### When Adding UI Components

```bash
# Always use shadcn/ui CLI first
pnpm dlx shadcn@latest add [component-name]

# Then customize in components/ui/ if needed
```

### When Creating API Hooks

```typescript
// lib/hooks/use-[entity].ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export function use[Entity]s(groupId: string) {
  return useQuery({
    queryKey: ['[entity]s', groupId],
    queryFn: () => fetch[Entity]s(groupId),
  });
}

export function useCreate[Entity]() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: create[Entity],
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['[entity]s'] });
    },
  });
}
```

### When Creating Zustand Stores

```typescript
// lib/store/[name]-store.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface [Name]State {
  // state
}

interface [Name]Actions {
  // actions
}

export const use[Name]Store = create<[Name]State & [Name]Actions>()(
  persist(
    (set, get) => ({
      // implementation
    }),
    { name: '[name]-storage' }
  )
);
```

## Mock API Pattern

```typescript
// app/api/[entity]/route.ts
import { NextResponse } from 'next/server';
import { mock[Entity]s } from '@/lib/api/mock/[entity]';

export async function GET(request: Request) {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 300));

  return NextResponse.json(mock[Entity]s);
}
```

## Component Patterns

### Server Component (Default)

```typescript
// Data fetching, no interactivity
export default async function Page() {
  const data = await fetchData();
  return <ClientComponent data={data} />;
}
```

### Client Component

```typescript
"use client"
// Interactivity, hooks, event handlers
export function InteractiveComponent() {
  const [state, setState] = useState();
  return <button onClick={() => setState(...)}>Click</button>;
}
```

### Feature Component Structure

```
components/features/reading-log/
├── ReadingLogCard.tsx      # Display single log
├── ReadingLogList.tsx      # List of logs
├── ReadingLogForm.tsx      # Create/Edit form
├── ReadingLogStatus.tsx    # Status badge
└── index.ts                # Barrel export
```

## Testing Guidelines

### E2E Test Structure

```typescript
// e2e/[feature].spec.ts
import { test, expect } from '@playwright/test';

test.describe('[Feature]', () => {
  test.beforeEach(async ({ page }) => {
    // Setup: login, navigate
  });

  test('should [action]', async ({ page }) => {
    // Arrange
    // Act
    // Assert
  });
});
```

### Critical User Flows to Test

1. Email OTP login flow
2. Create/join group
3. Search and add book
4. Create reading log
5. Vote for next book
6. View group dashboard

## Error Handling

### API Errors

```typescript
// Use TanStack Query error handling
const { data, error, isLoading } = useQuery(...);

if (error) {
  return <ErrorMessage error={error} />;
}
```

### Form Validation

```typescript
// Use Zod for validation
import { z } from 'zod';

const readingLogSchema = z.object({
  status: z.enum(['READING', 'STOPPED', 'FINISHED']),
  progressValue: z.number().min(0).max(100),
  memo: z.string().max(200).optional(),
});
```

## Performance Considerations

- Use Server Components for static content
- Lazy load feature components with `dynamic()`
- Prefetch data with `prefetchQuery`
- Use `Suspense` for loading states
- Optimize images with `next/image`

## Korean Language Support

- UI text should be in Korean
- Use semantic HTML for accessibility
- Test with Korean input (IME)
- Consider text length for UI layout
