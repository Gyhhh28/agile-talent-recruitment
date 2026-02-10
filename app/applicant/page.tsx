'use client';

import { JobPosting } from '@/types/job';
import { useAuth } from '@/lib/auth-context';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

export default function ApplicantView() {
  const { role, applicantId, logout } = useAuth();
  const router = useRouter();
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [loading, setLoading] = useState(true);
  const [appliedIds, setAppliedIds] = useState<Set<string>>(new Set());
  const [filters, setFilters] = useState({ role: '', keywords: '' });
  const [applyModalJobId, setApplyModalJobId] = useState<string | null>(null);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && role !== 'applicant') {
      router.replace('/login');
      return;
    }
    if (role === 'applicant' && !applicantId) {
      router.replace('/applicant/profile');
      return;
    }
  }, [role, applicantId, router]);

  useEffect(() => {
    fetchJobs();
  }, [filters]);

  useEffect(() => {
    if (applicantId) {
      fetch(`/api/applications?applicantId=${applicantId}`)
        .then((r) => r.json())
        .then((apps: { jobId: string }[]) => {
          setAppliedIds(new Set(apps.map((a) => a.jobId)));
        })
        .catch(() => {});
    }
  }, [applicantId]);

  const fetchJobs = async () => {
    try {
      const params = new URLSearchParams();
      params.append('stage', 'open');
      if (filters.role) params.append('role', filters.role);
      if (filters.keywords) params.append('keywords', filters.keywords);
      const response = await fetch(`/api/jobs?${params.toString()}`);
      const data = await response.json();
      setJobs(data);
    } catch (error) {
      console.error('Failed to fetch jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyWithResume = async () => {
    if (!applyModalJobId || !applicantId) return;
    setUploading(true);
    setUploadError('');
    try {
      let resumeUrl: string | null = null;

      if (resumeFile) {
        const formData = new FormData();
        formData.append('resume', resumeFile);
        const uploadRes = await fetch('/api/uploads', { method: 'POST', body: formData });
        if (!uploadRes.ok) {
          const d = await uploadRes.json();
          throw new Error(d.error || 'Resume upload failed');
        }
        const uploadData = await uploadRes.json();
        resumeUrl = uploadData.resumeUrl;
      }

      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId: applyModalJobId, applicantId, resumeUrl }),
      });
      if (res.ok) {
        setAppliedIds((prev) => new Set(prev).add(applyModalJobId));
        setApplyModalJobId(null);
        setResumeFile(null);
      } else {
        const d = await res.json();
        setUploadError(d.error || 'Failed to apply');
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Failed to apply');
    } finally {
      setUploading(false);
    }
  };

  const getStatusClass = (status: string) =>
    status === 'open' ? 'status-open' : '';

  if (role !== 'applicant') return null;
  if (!applicantId) return null;

  return (
    <div>
      <header className="header">
        <nav className="nav">
          <Link href="/applicant" className="nav-link">
            <h1>Agile Talent Recruitment</h1>
          </Link>
          <Link href="/applicant" className="nav-link active">
            View Jobs
          </Link>
          <Link href="/applicant/profile" className="nav-link">
            My Profile
          </Link>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ marginLeft: 'auto' }}
            onClick={() => {
              logout();
              router.push('/login');
            }}
          >
            Logout
          </button>
        </nav>
      </header>
      <div className="container">
        <h1 style={{ marginBottom: '2rem' }}>Available Job Postings</h1>

        <div style={{ marginBottom: '2rem' }}>
          <h2 style={{ marginBottom: '1rem', fontSize: '1.25rem' }}>Filters</h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '1rem',
              marginBottom: '1rem',
            }}
          >
            <div className="form-group">
              <label className="form-label">Filter by Role/Team</label>
              <input
                type="text"
                className="form-input"
                value={filters.role}
                onChange={(e) =>
                  setFilters({ ...filters, role: e.target.value })
                }
                placeholder="e.g., Engineering"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Search Keywords</label>
              <input
                type="text"
                className="form-input"
                value={filters.keywords}
                onChange={(e) =>
                  setFilters({ ...filters, keywords: e.target.value })
                }
                placeholder="Search in title, requirements, team..."
              />
            </div>
          </div>
          {(filters.role || filters.keywords) && (
            <button
              onClick={() => setFilters({ role: '', keywords: '' })}
              className="btn btn-secondary"
              style={{ marginTop: '0.5rem' }}
            >
              Clear Filters
            </button>
          )}
        </div>

        {loading ? (
          <p>Loading...</p>
        ) : jobs.length === 0 ? (
          <div className="empty-state">
            <h2>No open positions found</h2>
            <p>
              {filters.role || filters.keywords
                ? 'Try adjusting your filters or check back later for new opportunities'
                : 'Check back later for new opportunities'}
            </p>
          </div>
        ) : (
          <div>
            <p style={{ marginBottom: '1rem', color: '#666' }}>
              Found {jobs.length} position{jobs.length !== 1 ? 's' : ''}
            </p>
            <div className="job-list">
              {jobs.map((job) => (
                <div key={job.id} className="job-card">
                  <div className="job-title">{job.title}</div>
                  <div className="job-meta">
                    <span>
                      <strong>Team:</strong> {job.team}
                    </span>
                    <span>
                      <strong>Employment Type:</strong>{' '}
                      {job.employmentType
                        .replace(/-/g, ' ')
                        .split(' ')
                        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
                        .join(' ')}
                    </span>
                    <span>
                      <strong>Location:</strong> {job.location}
                    </span>
                    <span className={`job-status ${getStatusClass(job.status)}`}>
                      {job.status.toUpperCase()}
                    </span>
                    <span>
                      <strong>Posted:</strong>{' '}
                      {new Date(job.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="job-requirements">
                    <strong>Requirements:</strong>
                    <p style={{ marginTop: '0.5rem' }}>{job.requirements}</p>
                  </div>
                  <div style={{ marginTop: '1rem' }}>
                    {appliedIds.has(job.id) ? (
                      <span
                        className="job-status status-filled"
                        style={{ padding: '0.5rem 1rem' }}
                      >
                        Applied
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => {
                          if (!applicantId) {
                            router.push('/applicant/profile');
                            return;
                          }
                          setApplyModalJobId(job.id);
                          setResumeFile(null);
                          setUploadError('');
                        }}
                      >
                        Apply for this job
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Resume Upload Modal */}
      {applyModalJobId && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '10px',
            padding: '2rem',
            maxWidth: '500px',
            width: '90%',
            boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)'
          }}>
            <h2 style={{ marginBottom: '1rem', fontSize: '1.25rem' }}>
              Upload Resume
            </h2>
            <p style={{ marginBottom: '1.5rem', color: '#666' }}>
              Attach a resume for this application (optional). You can also skip this step.
            </p>
            <div className="form-group">
              <input
                ref={fileInputRef}
                type="file"
                onChange={(e) => {
                  if (e.target.files?.[0]) {
                    setResumeFile(e.target.files[0]);
                    setUploadError('');
                  }
                }}
                className="form-input"
              />
              {resumeFile && (
                <p style={{ marginTop: '0.5rem', fontSize: '0.9rem', color: '#666' }}>
                  Selected: {resumeFile.name}
                </p>
              )}
            </div>
            {uploadError && (
              <p style={{ color: '#dc3545', marginBottom: '1rem' }}>{uploadError}</p>
            )}
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
              <button
                onClick={() => { setApplyModalJobId(null); setResumeFile(null); setUploadError(''); }}
                className="btn btn-secondary"
                disabled={uploading}
              >
                Cancel
              </button>
              <button
                onClick={handleApplyWithResume}
                className="btn btn-primary"
                disabled={uploading}
              >
                {uploading
                  ? 'Submitting...'
                  : resumeFile
                    ? 'Upload & Apply'
                    : 'Apply without Resume'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
