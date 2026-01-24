'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { JobPosting, JobStatus } from '@/types/job';

export default function HRDashboard() {
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    requirements: '',
    team: '',
  });

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const response = await fetch('/api/jobs');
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
        setFormData({ title: '', requirements: '', team: '' });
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

        <div style={{ marginTop: '2rem' }}>
          <h2 style={{ marginBottom: '1rem' }}>All Job Postings</h2>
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
                    <span className={`job-status ${getStatusClass(job.status)}`}>
                      {job.status.toUpperCase()}
                    </span>
                    <span>
                      <strong>Created:</strong>{' '}
                      {new Date(job.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="job-requirements">
                    <strong>Requirements:</strong>
                    <p style={{ marginTop: '0.5rem' }}>{job.requirements}</p>
                  </div>
                  {job.status === 'open' && (
                    <div style={{ marginTop: '1rem' }} className="btn-group">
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
                    <div style={{ marginTop: '1rem' }}>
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
