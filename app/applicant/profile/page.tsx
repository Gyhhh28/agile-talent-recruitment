'use client';

import { useAuth } from '@/lib/auth-context';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState, useEffect } from 'react';

export default function ApplicantProfilePage() {
  const { role, applicantId, setRole, setApplicantId, logout } = useAuth();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [resumeUrl, setResumeUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(!!applicantId);
  const [error, setError] = useState('');

  useEffect(() => {
    if (applicantId) {
      fetch(`/api/applicants/${applicantId}`)
        .then(async (r) => {
          if (!r.ok) {
            const data = await r.json().catch(() => ({}));
            setError(data.error || 'Profile not found. Your session may have expired—please log in again or create a new profile.');
            setApplicantId(null);
            return;
          }
          const data = await r.json() as { name?: string; email?: string; resumeUrl?: string | null };
          if (data.name != null) setName(data.name);
          if (data.email != null) setEmail(data.email);
          if (data.resumeUrl !== undefined) setResumeUrl(data.resumeUrl);
        })
        .catch(() => setError('Failed to load profile'))
        .finally(() => setFetching(false));
    } else {
      setFetching(false);
    }
  }, [applicantId, setApplicantId]);

  // Only redirect to login when editing an existing profile without being logged in as applicant.
  // Allow anyone to access the create-profile form (no applicantId yet).
  if (typeof window !== 'undefined' && applicantId != null && role !== 'applicant') {
    router.replace('/login');
    return null;
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setFile(e.target.files[0]);
      setError('');
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      let finalResumeUrl = resumeUrl;
      if (file) {
        const formData = new FormData();
        formData.append('resume', file);
        const uploadRes = await fetch('/api/uploads', { method: 'POST', body: formData });
        if (!uploadRes.ok) {
          const d = await uploadRes.json();
          throw new Error(d.error || 'Resume upload failed');
        }
        const uploadData = await uploadRes.json();
        finalResumeUrl = uploadData.resumeUrl;
      }
      const res = await fetch('/api/applicants', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, resumeUrl: finalResumeUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create profile');
      setRole('applicant');
      setApplicantId(data.id);
      router.push('/applicant');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      let finalResumeUrl = resumeUrl;
      if (file) {
        const formData = new FormData();
        formData.append('resume', file);
        const uploadRes = await fetch('/api/uploads', { method: 'POST', body: formData });
        if (!uploadRes.ok) {
          const d = await uploadRes.json();
          throw new Error(d.error || 'Resume upload failed');
        }
        const uploadData = await uploadRes.json();
        finalResumeUrl = uploadData.resumeUrl;
      }
      const body: { name: string; email: string; resumeUrl?: string | null; currentPassword?: string; newPassword?: string } = {
        name,
        email,
        resumeUrl: finalResumeUrl,
      };
      if (newPassword.trim()) {
        body.currentPassword = currentPassword;
        body.newPassword = newPassword;
      }
      const res = await fetch(`/api/applicants/${applicantId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update profile');
      router.push('/applicant');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const isEdit = !!applicantId;

  if (fetching) {
    return (
      <div className="container">
        <p>Loading profile...</p>
      </div>
    );
  }

  return (
    <div>
      <header className="header">
        <nav className="nav">
          <Link href="/applicant" className="nav-link">
            <h1>Agile Talent Recruitment</h1>
          </Link>
          <Link href="/applicant/profile" className="nav-link active">
            My Profile
          </Link>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ marginLeft: 'auto' }}
            onClick={() => { logout(); router.push('/login'); }}
          >
            Logout
          </button>
        </nav>
      </header>
      <div className="container">
        <h1 style={{ marginBottom: '2rem' }}>{isEdit ? 'Edit your profile' : 'Create your profile'}</h1>
        <p style={{ color: '#666', marginBottom: '1.5rem' }}>
          {isEdit ? 'Update your details and resume.' : 'Add your details, set a password, and upload a resume to apply for jobs.'}
        </p>
        <div className="card">
          <form onSubmit={isEdit ? handleUpdate : handleCreate}>
            <div className="form-group">
              <label className="form-label">Full name</label>
              <input
                type="text"
                className="form-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Your name"
              />
            </div>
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
            {!isEdit && (
              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  type="password"
                  className="form-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required={!isEdit}
                  placeholder="••••••••"
                  minLength={6}
                />
                <p style={{ fontSize: '0.85rem', color: '#666', marginTop: '0.25rem' }}>At least 6 characters</p>
              </div>
            )}
            {isEdit && (
              <div className="form-group">
                <label className="form-label">Change password (optional)</label>
                <input
                  type="password"
                  className="form-input"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Current password"
                  style={{ marginBottom: '0.5rem' }}
                />
                <input
                  type="password"
                  className="form-input"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password (min 6 characters)"
                  minLength={6}
                />
              </div>
            )}
            <div className="form-group">
              <label className="form-label">Resume (PDF, DOC, DOCX)</label>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleFileChange}
                className="form-input"
              />
              {file && (
                <p style={{ marginTop: '0.5rem', fontSize: '0.9rem', color: '#666' }}>Selected: {file.name}</p>
              )}
              {isEdit && resumeUrl && !file && (
                <p style={{ marginTop: '0.5rem', fontSize: '0.9rem', color: '#666' }}>
                  Current: <a href={resumeUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#0070f3' }}>View resume</a>
                </p>
              )}
            </div>
            {error && <p style={{ color: '#dc3545', marginBottom: '1rem' }}>{error}</p>}
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : isEdit ? 'Save changes' : 'Create profile'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
