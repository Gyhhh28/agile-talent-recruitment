'use client';

import { useAuth } from '@/lib/auth-context';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function LoginPage() {
  const { role, setRole, setApplicantId } = useAuth();
  const router = useRouter();
  const [showApplicantForm, setShowApplicantForm] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (role === 'hr') {
      router.replace('/hr');
      return;
    }
    if (role === 'applicant') {
      router.replace('/applicant');
    }
  }, [role, router]);

  const handleHR = () => {
    setRole('hr');
    router.push('/hr');
  };

  const handleApplicantLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/applicant-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Login failed');
        setLoading(false);
        return;
      }
      setRole('applicant');
      setApplicantId(data.id);
      router.push('/applicant');
    } catch {
      setError('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  if (role === 'hr') return null;

  return (
    <div className="container" style={{ maxWidth: '480px', margin: '4rem auto', textAlign: 'center' }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Agile Talent Recruitment</h1>
      <p style={{ color: '#666', marginBottom: '2rem' }}>Sign in to continue</p>

      {!showApplicantForm ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <button
            type="button"
            className="btn btn-primary"
            style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}
            onClick={handleHR}
          >
            I&apos;m HR / Talent Team
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}
            onClick={() => setShowApplicantForm(true)}
          >
            I&apos;m an Applicant
          </button>
        </div>
      ) : (
        <div className="card" style={{ textAlign: 'left' }}>
          <h2 style={{ marginBottom: '1rem', fontSize: '1.25rem' }}>Applicant login</h2>
          <form onSubmit={handleApplicantLogin}>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
              />
            </div>
            {error && <p style={{ color: '#dc3545', marginBottom: '1rem', fontSize: '0.9rem' }}>{error}</p>}
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
              {loading ? 'Logging in...' : 'Log in'}
            </button>
          </form>
          <p style={{ marginTop: '1rem', fontSize: '0.9rem', color: '#666' }}>
            Don&apos;t have an account?{' '}
            <Link href="/applicant/profile" style={{ color: '#0070f3' }}>
              Create your profile
            </Link>
          </p>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ marginTop: '0.5rem', width: '100%' }}
            onClick={() => { setShowApplicantForm(false); setError(''); }}
          >
            Back
          </button>
        </div>
      )}

      <p style={{ marginTop: '2rem', fontSize: '0.9rem', color: '#888' }}>
        {!showApplicantForm ? 'Choose your role to access the right dashboard.' : 'Log in with your email and password.'}
      </p>
    </div>
  );
}
