'use client';

import { Suspense } from 'react';
import AuthGuardInner from './AuthGuardInner';

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="page-skeleton" aria-busy="true" />}>
      <AuthGuardInner>{children}</AuthGuardInner>
    </Suspense>
  );
}
