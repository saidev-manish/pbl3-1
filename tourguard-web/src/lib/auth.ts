import { AppRole } from './roles';

export interface StoredUser {
  email: string;
  name: string;
  role: AppRole;
  supabase_id?: string;
}

export function isValidAllowedEmail(email: string): boolean {
  if (!email) return false;
  const clean = email.trim().toLowerCase();
  
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return false;

  const isGmail = clean.endsWith('@gmail.com');
  const isOrg = /\.org(\.[a-z]{2,})?$/.test(clean) || clean.endsWith('.org');
  const isEdu = /\.edu(\.[a-z]{2,})?$/.test(clean) || clean.endsWith('.edu');

  return isGmail || isOrg || isEdu;
}

export async function syncUserToDatabase(params: {
  email: string;
  name: string;
  role: AppRole;
  supabase_id?: string;
}): Promise<StoredUser> {
  const res = await fetch('/api/auth/user', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to save user profile');
  }

  return {
    email: data.user.email,
    name: data.user.name,
    role: data.user.role as AppRole,
    supabase_id: data.user.supabase_id,
  };
}

export async function fetchUserRole(email: string): Promise<AppRole | null> {
  const res = await fetch(`/api/auth/user?email=${encodeURIComponent(email)}`);
  if (res.status === 404) return null;

  const data = await res.json();
  if (!res.ok || !data.success) return null;

  return data.user.role as AppRole;
}

export function persistUserSession(user: StoredUser): void {
  localStorage.setItem('user', JSON.stringify(user));
  localStorage.setItem('tourguard_role', user.role);
}

export function getStoredUser(): StoredUser | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem('user');
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as StoredUser;
    if (parsed.email && parsed.role) return parsed;
  } catch {
    return null;
  }
  return null;
}

export function getStoredRole(): AppRole | null {
  const role = localStorage.getItem('tourguard_role');
  if (role === 'TOURIST' || role === 'AUTHORITY_OFFICER' || role === 'SUPER_ADMIN') {
    return role;
  }
  return null;
}
