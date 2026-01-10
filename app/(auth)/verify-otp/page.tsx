import { Suspense } from 'react';

import { OtpForm } from '@/components/features/auth/OtpForm';
import { Skeleton } from '@/components/ui/skeleton';

function OtpFormSkeleton() {
  return (
    <div className="bg-card space-y-4 rounded-lg border p-6">
      <Skeleton className="mx-auto h-6 w-32" />
      <Skeleton className="mx-auto h-4 w-48" />
      <div className="flex justify-center gap-2 py-4">
        {Array(6)
          .fill(0)
          .map((_, i) => (
            <Skeleton key={i} className="h-14 w-12" />
          ))}
      </div>
      <Skeleton className="h-12 w-full" />
    </div>
  );
}

export default function VerifyOtpPage() {
  return (
    <Suspense fallback={<OtpFormSkeleton />}>
      <OtpForm />
    </Suspense>
  );
}
