'use client';

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body>
        <main style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
          <h1>Something went wrong</h1>
          <p>We could not load the TourGuard Admin Portal.</p>
          <button type="button" onClick={reset}>Try again</button>
        </main>
      </body>
    </html>
  );
}
