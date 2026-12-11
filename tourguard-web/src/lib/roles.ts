export type AppRole = 'TOURIST' | 'VERIFICATION_OFFICER' | 'AUTHORITY_OFFICER' | 'SUPER_ADMIN';

export const ADMIN_BASE_URL = process.env.NEXT_PUBLIC_ADMIN_URL;
export const WEB_BASE_URL = process.env.NEXT_PUBLIC_WEB_URL;

if (!ADMIN_BASE_URL || !WEB_BASE_URL) {
  throw new Error('Missing NEXT_PUBLIC_ADMIN_URL or NEXT_PUBLIC_WEB_URL');
}

/** Default landing page per role after login */
export function getRoleHomePath(role: AppRole): string {
  switch (role) {
    case 'TOURIST':
      return '/dashboard';
    case 'VERIFICATION_OFFICER':
      return `${ADMIN_BASE_URL}/verify?role=${role}`;
    case 'AUTHORITY_OFFICER':
      return `${ADMIN_BASE_URL}/verify?role=${role}`;
    case 'SUPER_ADMIN':
      return `${ADMIN_BASE_URL}/admin?role=${role}`;
    default:
      return '/dashboard';
  }
}

export function isExternalRedirect(path: string): boolean {
  return path.startsWith('http://') || path.startsWith('https://');
}

export function redirectToRoleHome(role: AppRole): void {
  const home = getRoleHomePath(role);
  if (isExternalRedirect(home)) {
    window.location.href = home;
  } else {
    window.location.href = home;
  }
}

export function isTouristRole(role: string | null | undefined): boolean {
  return !role || role === 'TOURIST';
}
