'use client';

import { useAuth } from '@/lib/auth-context';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function Home() {
  const { role } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (role === 'hr') {
      router.replace('/hr');
      return;
    }
    if (role === 'applicant') {
      router.replace('/applicant');
      return;
    }
    if (role === null) {
      router.replace('/login');
      return;
    }
  }, [role, router]);

  return (
    <div>
      <header className="header">
        <nav className="nav">
          <h1>Agile Talent Recruitment</h1>
        </nav>
      </header>
      <div className="container">
        <div style={{ textAlign: 'center', padding: '4rem 0' }}>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>
            Welcome to Talent Recruitment
          </h1>
          <p style={{ fontSize: '1.2rem', color: '#666', marginBottom: '3rem' }}>
            Redirecting you...
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/login" className="btn btn-primary">
              Go to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
