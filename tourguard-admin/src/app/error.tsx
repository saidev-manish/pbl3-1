'use client';

import { useEffect } from 'react';

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('Admin application error:', error);
  }, [error]);

  return (
    <main style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
      <h1>Something went wrong</h1>
      <p>We could not complete that request.</p>
      <button type="button" onClick={reset}>Try again</button>
    </main>
  );
}
