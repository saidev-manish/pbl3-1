'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export type UserRole = 
  | 'SUPER_ADMIN'
  | 'AUTHORITY_OFFICER'
  | 'VERIFICATION_OFFICER'
  | 'POLICE_AUTHORITY'
  | 'MEDICAL_AUTHORITY'
  | 'TOURIST';

interface RoleContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
  hasPermission: (permission: string) => boolean;
}

const RoleContext = createContext<RoleContextType | undefined>(undefined);

export const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  SUPER_ADMIN: [
    'manage_officers',
    'manage_permissions',
    'system_configuration',
    'view_documents',
    'approve_reject_documents',
    'access_verified_identity',
    'emergency_information',
    'view_audit_logs'
  ],
  AUTHORITY_OFFICER: [
    'view_documents',
    'approve_reject_documents',
    'add_notes',
    'access_verified_identity',
    'emergency_information',
    'view_incidents',
    'view_ai_alerts'
  ],
  VERIFICATION_OFFICER: [
    'view_documents',
    'approve_reject_documents',
    'add_notes'
  ],
  POLICE_AUTHORITY: [
    'access_verified_identity',
    'emergency_information',
    'view_incidents',
    'view_ai_alerts'
  ],
  MEDICAL_AUTHORITY: [
    'access_verified_identity',
    'emergency_information',
    'view_incidents'
  ],
  TOURIST: [
    'upload_documents',
    'view_status',
    'download_digital_id'
  ]
};

export const RoleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [role, setRoleState] = useState<UserRole>('SUPER_ADMIN');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const searchParams = new URLSearchParams(window.location.search);
      const urlRole = searchParams.get('role') as UserRole;
      if (urlRole && ROLE_PERMISSIONS[urlRole]) {
        setRoleState(urlRole);
        localStorage.setItem('tourguard_role', urlRole);
        return;
      }
      const saved = localStorage.getItem('tourguard_role') as UserRole;
      if (saved && ROLE_PERMISSIONS[saved]) {
        setRoleState(saved);
      }
    }
  }, []);

  const setRole = (newRole: UserRole) => {
    setRoleState(newRole);
    localStorage.setItem('tourguard_role', newRole);
  };

  const hasPermission = (permission: string): boolean => {
    const perms = ROLE_PERMISSIONS[role] || [];
    return perms.includes(permission);
  };

  return (
    <RoleContext.Provider value={{ role, setRole, hasPermission }}>
      {children}
    </RoleContext.Provider>
  );
};

export const useRole = () => {
  const context = useContext(RoleContext);
  if (!context) {
    throw new Error('useRole must be used within a RoleProvider');
  }
  return context;
};
