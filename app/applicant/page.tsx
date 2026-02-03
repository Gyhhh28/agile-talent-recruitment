'use client';

import { JobPosting } from '@/types/job';
import { useAuth } from '@/lib/auth-context';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function ApplicantView() {
  const { role, applicantId, logout } = useAuth();
  const router = useRouter();
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [loading, setLoading] = useState(true);
  const [appliedIds, setAppliedIds] = useState<Set<string>>(new Set());
  const [filters, setFilters] = useState({ role: '', keywords: '' });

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

  const handleApply = async (jobId: string) => {
    if (!applicantId) {
      router.push('/applicant/profile');
      return;
    }
    try {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId, applicantId }),
      });
      if (res.ok) {
        setAppliedIds((prev) => new Set(prev).add(jobId));
      } else {
        const d = await res.json();
        alert(d.error || 'Failed to apply');
      }
    } catch {
      alert('Failed to apply');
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
                        onClick={() => handleApply(job.id)}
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
    </div>
  );
}
