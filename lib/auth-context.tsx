'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export type UserRole = 'hr' | 'applicant' | null;

type AuthState = {
  role: UserRole;
  applicantId: string | null;
  setRole: (role: UserRole) => void;
  setApplicantId: (id: string | null) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthState | null>(null);

const ROLE_KEY = 'agile-recruitment-role';
const APPLICANT_ID_KEY = 'agile-recruitment-applicant-id';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [role, setRoleState] = useState<UserRole>(null);
  const [applicantId, setApplicantIdState] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const r = (typeof window !== 'undefined' && window.localStorage.getItem(ROLE_KEY)) as UserRole | null;
    const a = typeof window !== 'undefined' ? window.localStorage.getItem(APPLICANT_ID_KEY) : null;
    if (r === 'hr' || r === 'applicant') setRoleState(r);
    if (a) setApplicantIdState(a);
    setMounted(true);
  }, []);

  const setRole = (r: UserRole) => {
    setRoleState(r);
    if (typeof window !== 'undefined') {
      if (r) localStorage.setItem(ROLE_KEY, r);
      else localStorage.removeItem(ROLE_KEY);
    }
  };

  const setApplicantId = (id: string | null) => {
    setApplicantIdState(id);
    if (typeof window !== 'undefined') {
      if (id) localStorage.setItem(APPLICANT_ID_KEY, id);
      else localStorage.removeItem(APPLICANT_ID_KEY);
    }
  };

  const logout = () => {
    setRoleState(null);
    setApplicantIdState(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem(ROLE_KEY);
      localStorage.removeItem(APPLICANT_ID_KEY);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        role: mounted ? role : null,
        applicantId: mounted ? applicantId : null,
        setRole,
        setApplicantId,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
