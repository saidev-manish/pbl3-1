'use client';

import AuthScreen from '@/components/AuthScreen';

export default function AuthPage() {
  return (
    <div style={{ minHeight: '100vh', background: '#F8FAFC', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem 1rem' }}>
      <AuthScreen />
    </div>
  );
}
