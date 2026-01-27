'use client';

import { JobPosting } from '@/types/job';
import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function ApplicantView() {
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    role: '',
    keywords: '',
  });

  useEffect(() => {
    fetchJobs();
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [filters]);

  const fetchJobs = async () => {
    try {
      const params = new URLSearchParams();
      params.append('stage', 'open'); // Always filter by open status
      if (filters.role) params.append('role', filters.role);
      if (filters.keywords) params.append('keywords', filters.keywords);

      const url = `/api/jobs?${params.toString()}`;
      const response = await fetch(url);
      const data = await response.json();
      setJobs(data);
    } catch (error) {
      console.error('Failed to fetch jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusClass = (status: string) => {
    if (status === 'open') return 'status-open';
    return '';
  };

  return (
    <div>
      <header className="header">
        <nav className="nav">
          <Link href="/" className="nav-link">
            <h1>Agile Talent Recruitment</h1>
          </Link>
          <Link href="/hr" className="nav-link">
            HR Dashboard
          </Link>
          <Link href="/applicant" className="nav-link active">
            View Jobs
          </Link>
          <Link href="/requisition-status" className="nav-link">
            Requisition Status
          </Link>
          <Link href="/job-board" className="nav-link">
            Upload Resume
          </Link>
        </nav>
      </header>
      <div className="container">
        <h1 style={{ marginBottom: '2rem' }}>Available Job Postings</h1>
        
        {/* Filters */}
        <div style={{ marginBottom: '2rem' }}>
          <h2 style={{ marginBottom: '1rem', fontSize: '1.25rem' }}>Filters</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Filter by Role/Team</label>
              <input
                type="text"
                className="form-input"
                value={filters.role}
                onChange={(e) => setFilters({ ...filters, role: e.target.value })}
                placeholder="e.g., Engineering"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Search Keywords</label>
              <input
                type="text"
                className="form-input"
                value={filters.keywords}
                onChange={(e) => setFilters({ ...filters, keywords: e.target.value })}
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
                      <strong>Employment Type:</strong> {job.employmentType.replace('-', ' ').split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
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
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
