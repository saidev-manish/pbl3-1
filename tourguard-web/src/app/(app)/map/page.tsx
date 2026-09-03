'use client';

import { Suspense } from 'react';
import MapPageContent from './MapPageContent';
import { Loader2 } from 'lucide-react';

export default function MapPage() {
  return (
    <Suspense
      fallback={
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-light)' }}>
          <Loader2 size={18} className="spin" /> Loading map...
        </div>
      }
    >
      <MapPageContent />
    </Suspense>
  );
}
