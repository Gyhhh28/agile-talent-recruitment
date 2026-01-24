'use client';

import { JobPosting } from '@/types/job';
import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function ApplicantView() {
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const response = await fetch('/api/jobs');
      const data = await response.json();
      // Filter to show only open positions
      const openJobs = data.filter((job: JobPosting) => job.status === 'open');
      setJobs(openJobs);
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
        </nav>
      </header>
      <div className="container">
        <h1 style={{ marginBottom: '2rem' }}>Available Job Postings</h1>
        {loading ? (
          <p>Loading...</p>
        ) : jobs.length === 0 ? (
          <div className="empty-state">
            <h2>No open positions at the moment</h2>
            <p>Check back later for new opportunities</p>
          </div>
        ) : (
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
        )}
      </div>
    </div>
  );
}
