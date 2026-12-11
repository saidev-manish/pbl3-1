'use client';

import React, { useState, useEffect, useRef } from 'react';
import styles from './AuthScreen.module.css';
import { supabase } from '@/lib/supabase';
import {
  ArrowRight,
  CheckCircle2,
  User,
  ShieldCheck,
  Crown,
  Mail,
  Lock,
  Eye,
  EyeOff,
  LockKeyhole
} from 'lucide-react';
import { AppRole } from '@/lib/roles';
import { fetchUserRole, persistUserSession, syncUserToDatabase, isValidAllowedEmail } from '@/lib/auth';
import { redirectToRoleHome } from '@/lib/roles';
import type { Session } from '@supabase/supabase-js';

interface AuthScreenProps {
  onLoginSuccess?: (user: { email: string; name: string; role: AppRole }) => void;
}

export type RecommendedRole = AppRole;

interface RoleConfig {
  key: RecommendedRole;
  title: string;
  icon: React.ReactNode;
  whoUses: string;
  access: string;
  color: string;
  bgLight: string;
}

const ROLES_CONFIG: RoleConfig[] = [
  {
    key: 'TOURIST',
    title: 'Tourist',
    icon: <User size={16} color="#10b981" />,
    whoUses: 'Tourist / User',
    access: 'Digital ID, upload docs, QR code, SOS',
    color: '#10b981',
    bgLight: '#ecfdf5'
  },
  {
    key: 'AUTHORITY_OFFICER',
    title: 'Verification Officer',
    icon: <ShieldCheck size={16} color="#1d4ed8" />,
    whoUses: 'Police / Security / Staff',
    access: 'Verify ID, review docs, respond to SOS',
    color: '#1d4ed8',
    bgLight: '#eff6ff'
  },
  {
    key: 'SUPER_ADMIN',
    title: 'Super Admin',
    icon: <Crown size={16} color="#d97706" />,
    whoUses: 'System administrator',
    access: 'Manage officers, roles, logs & analytics',
    color: '#d97706',
    bgLight: '#fffbeb'
  }
];

async function resolveUserRole(
  email: string,
  selectedRole: AppRole,
  isSignup: boolean
): Promise<AppRole> {
  const savedRole = await fetchUserRole(email);
  if (savedRole) {
    if (!isSignup && savedRole !== selectedRole) {
      throw new Error(`This account is registered as ${savedRole.replace('_', ' ').toLowerCase()}. Please select the correct role.`);
    }
    return savedRole;
  }
  return selectedRole;
}

export default function AuthScreen({ onLoginSuccess }: AuthScreenProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRoleKey, setSelectedRoleKey] = useState<RecommendedRole>('TOURIST');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const processingOAuthRef = useRef(false);

  const currentRoleConfig = ROLES_CONFIG.find(r => r.key === selectedRoleKey) || ROLES_CONFIG[0];

  useEffect(() => {
    let active = true;

    const handleOAuthSession = async (session: Session) => {
      if (processingOAuthRef.current) return;
      if (!session?.user?.email) return;

      processingOAuthRef.current = true;
      setLoading(true);

      try {
        const authUser = session.user;
        const userEmail = authUser.email;
        if (!userEmail) return;

        if (!isValidAllowedEmail(userEmail)) {
          throw new Error('Access denied. Only @gmail.com, .org, or .edu email addresses are allowed.');
        }

        const displayName =
          authUser.user_metadata?.full_name ||
          authUser.user_metadata?.name ||
          userEmail.split('@')[0] ||
          'User';

        let targetRole: AppRole = selectedRoleKey;
        if (typeof window !== 'undefined') {
          const pendingRole = localStorage.getItem('pending_oauth_role') as AppRole | null;
          if (pendingRole) {
            targetRole = pendingRole;
            localStorage.removeItem('pending_oauth_role');
          }
        }

        const role = await resolveUserRole(
          userEmail,
          targetRole,
          false
        );

        const userData = await syncUserToDatabase({
          email: userEmail,
          name: displayName,
          role,
          supabase_id: authUser.id,
        });

        if (active) {
          persistUserSession(userData);
          onLoginSuccess?.(userData);
          redirectToRoleHome(userData.role);
        }
      } catch (err: unknown) {
        if (active) {
          console.error('Google OAuth login error:', err);
          setError('Google OAuth login failed');
          setLoading(false);
        }
      }
    };

    const initializeAuthSession = async () => {
      try {
        let session: Session | null = null;
        const oauthCode = new URLSearchParams(window.location.search).get('code');

        if (oauthCode) {
          const { data, error } = await supabase.auth.exchangeCodeForSession(oauthCode);
          if (error) throw error;
          session = data.session;
          window.history.replaceState({}, document.title, window.location.pathname);
        } else {
          const { data, error } = await supabase.auth.getSession();
          if (error) throw error;
          session = data.session;
        }

        if (session) {
          await handleOAuthSession(session);
        }
      } catch (err: unknown) {
        console.error('Google OAuth callback error:', err);
        if (active) {
          setError('Google sign-in failed. Please try again.');
          setLoading(false);
        }
      }
    };

    initializeAuthSession();

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if ((event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') && session) {
        handleOAuthSession(session);
      }
    });

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
    };
  }, [onLoginSuccess, selectedRoleKey]);

  const completeAuth = async (
    authUser: { email?: string | null; id: string; user_metadata?: { name?: string; role?: string } },
    displayName: string,
    isSignup: boolean
  ) => {
    if (!authUser.email) {
      throw new Error('Authenticated user is missing an email address.');
    }

    if (!isValidAllowedEmail(authUser.email)) {
      throw new Error('Access denied. Only @gmail.com, .org, or .edu email addresses are allowed.');
    }

    const role = await resolveUserRole(authUser.email, selectedRoleKey, isSignup);

    const userData = await syncUserToDatabase({
      email: authUser.email,
      name: displayName,
      role,
      supabase_id: authUser.id,
    });

    persistUserSession(userData);
    onLoginSuccess?.(userData);
    redirectToRoleHome(userData.role);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanEmail = email.trim();
    if (!isValidAllowedEmail(cleanEmail)) {
      setError('Invalid email address format. Only @gmail.com, .org, or .edu emails are allowed.');
      return;
    }

    setLoading(true);

    try {
      if (isLogin) {
        const { data, error: authError } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (authError) throw authError;
        if (!data.user) throw new Error('Login failed. Please try again.');

        await completeAuth(
          data.user,
          data.user.user_metadata?.name || 'User',
          false
        );
      } else {
        const { data, error: authError } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: { name, role: selectedRoleKey },
          },
        });
        if (authError) throw authError;
        if (!data.user) throw new Error('Signup failed. Please try again.');

        await completeAuth(data.user, name, true);
      }
    } catch (err: unknown) {
      console.error('Authentication error:', err);
      setError('Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setError('');
    setLoading(true);
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem('pending_oauth_role', selectedRoleKey);
      }
      const { data, error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth`,
          skipBrowserRedirect: true,
        },
      });
      if (oauthError) throw oauthError;
      if (!data.url) throw new Error('Supabase did not return a Google OAuth URL');
      window.location.assign(data.url);
    } catch (err: unknown) {
      console.error('Google sign-in error:', err);
      setError(err instanceof Error ? err.message : 'Google sign-in failed');
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.authWrapper}>

        {/* Left Side: TourGuard Hero Banner */}
        <div className={styles.heroSide}>
          <img
            src="/auth-hero.jpg"
            alt="TourGuard - Smart Tourism Safer Journeys"
            className={styles.heroImage}
          />
        </div>

        {/* Right Side: Auth Form & 4 Role Selector Grid */}
        <div className={styles.card}>

          {/* Recommended Login Roles Selector Box */}
          <div className={styles.rolesContainer}>
            <div className={styles.rolesHeader}>
              <h3 className={styles.rolesTitle}>
                <LockKeyhole size={16} /> Recommended Login Roles
              </h3>
              <span className={styles.rolesSubtitle}>Select your access profile</span>
            </div>

            <div className={styles.rolesGrid}>
              {ROLES_CONFIG.map((role) => {
                const isSelected = selectedRoleKey === role.key;
                return (
                  <div
                    key={role.key}
                    className={styles.roleCard}
                    onClick={() => setSelectedRoleKey(role.key)}
                    style={{
                      borderColor: isSelected ? role.color : '#e2e8f0',
                      backgroundColor: isSelected ? role.bgLight : '#ffffff',
                      boxShadow: isSelected ? `0 4px 14px ${role.color}25` : 'none'
                    }}
                  >
                    <div className={styles.roleHeader}>
                      <div className={styles.roleName}>
                        {role.icon}
                        <span>{role.title}</span>
                      </div>
                      <span
                        className={styles.userScope}
                        style={{
                          color: isSelected ? role.color : '#64748b',
                          background: isSelected ? 'rgba(255,255,255,0.8)' : '#f1f5f9'
                        }}
                      >
                        {role.whoUses}
                      </span>
                    </div>

                    <div className={styles.roleAccess}>
                      {role.access}
                    </div>
                  </div>
                );
              })}
            </div>

            <div
              className={styles.activeBadge}
              style={{
                background: currentRoleConfig.bgLight,
                color: currentRoleConfig.color,
                border: `1px solid ${currentRoleConfig.color}40`
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <CheckCircle2 size={16} color={currentRoleConfig.color} />
                <span>Target Role: <strong>{currentRoleConfig.title}</strong> ({currentRoleConfig.whoUses})</span>
              </div>
              <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>
                {selectedRoleKey === 'TOURIST' ? 'Web Portal' : 'Admin Terminal'}
              </span>
            </div>
          </div>

          <h2 className={styles.title}>{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
          <p className={styles.subtitle}>
            {isLogin ? `Enter your credentials to access as ${currentRoleConfig.title}` : `Sign up to get started as ${currentRoleConfig.title}`}
          </p>

          {error && <p className={styles.error}>{error}</p>}

          <form className={styles.form} onSubmit={handleSubmit}>
            {!isLogin && (
              <div className={styles.inputGroup}>
                <label className={styles.label}>Full Name</label>
                <div className={styles.inputWrapper}>
                  <User size={18} className={styles.inputIcon} />
                  <input
                    type="text"
                    className={styles.input}
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              </div>
            )}

            <div className={styles.inputGroup}>
              <label className={styles.label}>Email Address</label>
              <div className={styles.inputWrapper}>
                <Mail size={18} className={styles.inputIcon} />
                <input
                  type="email"
                  className={styles.input}
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className={styles.inputGroup}>
              <label className={styles.label}>Password</label>
              <div className={styles.inputWrapper}>
                <Lock size={18} className={styles.inputIcon} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  className={styles.input}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className={styles.eyeButton}
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className={styles.button}
              disabled={loading}
              style={{
                backgroundColor: currentRoleConfig.color,
                boxShadow: `0 4px 14px ${currentRoleConfig.color}40`
              }}
            >
              {loading ? 'Processing...' : (isLogin ? `Sign In as ${currentRoleConfig.title}` : `Sign Up as ${currentRoleConfig.title}`)}
              <ArrowRight size={18} />
            </button>
          </form>

          <div className={styles.divider}>or</div>

          <button type="button" className={styles.googleButton} onClick={handleGoogleAuth} disabled={loading}>
            <svg className={styles.googleIcon} viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>
            Continue with Google
          </button>

          <p className={styles.switchText}>
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <span className={styles.switchLink} onClick={() => setIsLogin(!isLogin)} style={{ color: currentRoleConfig.color }}>
              {isLogin ? 'Sign up' : 'Log in'}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
