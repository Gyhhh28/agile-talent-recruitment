'use client';

import { JobPosting, JobStatus } from '@/types/job';
import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function HRDashboard() {
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    requirements: '',
    team: '',
    employmentType: 'full-time' as const,
    location: '',
  });
  const [filters, setFilters] = useState({
    role: '',
    stage: 'all' as JobStatus | 'all',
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
      if (filters.role) params.append('role', filters.role);
      if (filters.stage && filters.stage !== 'all') params.append('stage', filters.stage);
      if (filters.keywords) params.append('keywords', filters.keywords);

      const url = `/api/jobs${params.toString() ? '?' + params.toString() : ''}`;
      const response = await fetch(url);
      const data = await response.json();
      setJobs(data);
    } catch (error) {
      console.error('Failed to fetch jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const newJob = await response.json();
        setJobs([...jobs, newJob]);
        setFormData({ title: '', requirements: '', team: '', employmentType: 'full-time', location: '' });
        setShowForm(false);
      } else {
        const error = await response.json();
        alert(`Error: ${error.error}`);
      }
    } catch (error) {
      console.error('Failed to create job:', error);
      alert('Failed to create job posting');
    }
  };

  const handleStatusUpdate = async (id: string, status: JobStatus) => {
    try {
      const response = await fetch(`/api/jobs/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });

      if (response.ok) {
        const updatedJob = await response.json();
        setJobs(jobs.map(job => (job.id === id ? updatedJob : job)));
      } else {
        const error = await response.json();
        alert(`Error: ${error.error}`);
      }
    } catch (error) {
      console.error('Failed to update job status:', error);
      alert('Failed to update job status');
    }
  };

  const getStatusClass = (status: JobStatus) => {
    switch (status) {
      case 'open':
        return 'status-open';
      case 'filled':
        return 'status-filled';
      case 'cancelled':
        return 'status-cancelled';
      default:
        return '';
    }
  };

  return (
    <div>
      <header className="header">
        <nav className="nav">
          <Link href="/" className="nav-link">
            <h1>Agile Talent Recruitment</h1>
          </Link>
          <Link href="/hr" className="nav-link active">
            HR Dashboard
          </Link>
          <Link href="/applicant" className="nav-link">
            View Jobs
          </Link>
          <Link href="/requisition-status" className="nav-link">
            Requisition Status
          </Link>
          {/* Added Upload Resume link */}
          <Link href="/job-board" className="nav-link">
            Upload Resume
          </Link>
        </nav>
      </header>

      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h1>HR Dashboard</h1>
          <button
            onClick={() => setShowForm(!showForm)}
            className="btn btn-primary"
          >
            {showForm ? 'Cancel' : '+ Create New Job Posting'}
          </button>
        </div>

        {showForm && (
          <div className="card">
            <h2 style={{ marginBottom: '1.5rem' }}>Create New Job Posting</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Job Title</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  placeholder="e.g., Senior Software Engineer"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Team</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.team}
                  onChange={(e) => setFormData({ ...formData, team: e.target.value })}
                  required
                  placeholder="e.g., Engineering"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Employment Type</label>
                <select
                  className="form-input"
                  value={formData.employmentType}
                  onChange={(e) => setFormData({ ...formData, employmentType: e.target.value as any })}
                  required
                >
                  <option value="full-time">Full-Time</option>
                  <option value="part-time">Part-Time</option>
                  <option value="contract">Contract</option>
                  <option value="internship">Internship</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Location</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  required
                  placeholder="e.g., San Francisco, CA"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Requirements</label>
                <textarea
                  className="form-textarea"
                  value={formData.requirements}
                  onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                  required
                  placeholder="List the requirements for this position..."
                />
              </div>
              <button type="submit" className="btn btn-primary">
                Create Job Posting
              </button>
            </form>
          </div>
        )}

        {/* Filters */}
        <div style={{ marginTop: '2rem', marginBottom: '2rem' }}>
          <h2 style={{ marginBottom: '1rem' }}>Filters</h2>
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
              <label className="form-label">Filter by Stage</label>
              <select
                className="form-input"
                value={filters.stage}
                onChange={(e) => setFilters({ ...filters, stage: e.target.value as JobStatus | 'all' })}
              >
                <option value="all">All</option>
                <option value="open">Open</option>
                <option value="filled">Filled</option>
                <option value="cancelled">Cancelled</option>
              </select>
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
          {(filters.role || filters.stage !== 'all' || filters.keywords) && (
            <button
              onClick={() => setFilters({ role: '', stage: 'all', keywords: '' })}
              className="btn btn-secondary"
              style={{ marginTop: '0.5rem' }}
            >
              Clear Filters
            </button>
          )}
        </div>

        <div style={{ marginTop: '2rem' }}>
          <h2 style={{ marginBottom: '1rem'}}>All Job Postings ({jobs.length})</h2>
          {loading ? (
            <p>Loading...</p>
          ) : jobs.length === 0 ? (
            <div className="empty-state">
              <h2>No job postings yet</h2>
              <p>Create your first job posting to get started</p>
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
                      <strong>Created:</strong> {new Date(job.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="job-requirements">
                    <strong>Requirements:</strong>
                    <p style={{ marginTop: '0.5rem' }}>{job.requirements}</p>
                  </div>
                  {job.status === 'open' && (
                    <div style={{ marginTop: '1rem'}} className="btn-group">
                      <button
                        onClick={() => handleStatusUpdate(job.id, 'filled')}
                        className="btn btn-success"
                      >
                        Mark as Filled
                      </button>
                      <button
                        onClick={() => handleStatusUpdate(job.id, 'cancelled')}
                        className="btn btn-danger"
                      >
                        Mark as Cancelled
                      </button>
                    </div>
                  )}
                  {job.status !== 'open' && (
                    <div style={{ marginTop: '1rem'}}>
                      <button
                        onClick={() => handleStatusUpdate(job.id, 'open')}
                        className="btn btn-secondary"
                      >
                        Reopen Position
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
