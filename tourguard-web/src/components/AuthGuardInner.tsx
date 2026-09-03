'use client';

import { useState, useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import { supabase } from '@/lib/supabase';
import { getStoredRole, getStoredUser, persistUserSession } from '@/lib/auth';
import { AppRole, getRoleHomePath, isTouristRole } from '@/lib/roles';

const AuthScreen = dynamic(() => import('./AuthScreen'), { ssr: false });

type AuthUser = { email: string; name: string; role: string };

export default function AuthGuardInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const sharedMapView = pathname === '/map' && searchParams.has('share');

  const [user, setUser] = useState<AuthUser | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(!sharedMapView);

  useEffect(() => {
    if (sharedMapView) return;

    let active = true;

    const cached = getStoredUser();
    if (cached) {
      setUser(cached);
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!active) return;

      if (session?.user?.email) {
        const role =
          getStoredRole() ||
          (['TOURIST', 'AUTHORITY_OFFICER', 'SUPER_ADMIN'].includes(session.user.user_metadata?.role)
            ? session.user.user_metadata.role
            : 'TOURIST');

        const userData = {
          email: session.user.email,
          name: session.user.user_metadata?.name || 'User',
          role,
        };
        persistUserSession({ ...userData, role: role as AppRole });
        setUser(userData);

        if (!isTouristRole(role)) {
          window.location.href = getRoleHomePath(role as AppRole);
        }
      } else if (!cached) {
        setUser(null);
        localStorage.removeItem('user');
        localStorage.removeItem('tourguard_role');
      }

      setCheckingAuth(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user?.email) {
        const role = getStoredRole() || session.user.user_metadata?.role || 'TOURIST';
        setUser({
          email: session.user.email,
          name: session.user.user_metadata?.name || 'User',
          role,
        });
      } else {
        setUser(null);
        localStorage.removeItem('user');
        localStorage.removeItem('tourguard_role');
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [sharedMapView]);

  if (sharedMapView) return <>{children}</>;
  if (user && isTouristRole(user.role)) return <>{children}</>;
  if (checkingAuth) return <div className="page-skeleton" aria-busy="true" />;
  if (!user) return <AuthScreen onLoginSuccess={setUser} />;

  return null;
}
