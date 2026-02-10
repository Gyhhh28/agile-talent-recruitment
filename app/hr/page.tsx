'use client';

import { useAuth } from '@/lib/auth-context';
import { Applicant, Application, HiringPriority, JobPosting, JobStatus } from '@/types/job';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function HRDashboard() {
  const { role, logout } = useAuth();
  const router = useRouter();
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [applicantsByJob, setApplicantsByJob] = useState<Record<string, Array<Application & { applicant: Applicant }>>>({});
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

  const [editingRecruiterId, setEditingRecruiterId] = useState<string | null>(null);
  const [recruiterInput, setRecruiterInput] = useState("");
  const [managerInput, setManagerInput] = useState("");
  const [editingPriorityId, setEditingPriorityId] = useState<string | null>(null);
  const [priorityInput, setPriorityInput] = useState<HiringPriority>('medium');

  useEffect(() => {
    if (typeof window !== 'undefined' && role !== 'hr') {
      router.replace('/login');
      return;
    }
  }, [role, router]);

  useEffect(() => {
    fetchJobs();
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [filters]);

  useEffect(() => {
    jobs.forEach((job) => {
      fetch(`/api/jobs/${job.id}/applicants`)
        .then((r) => r.json())
        .then((data: Array<Application & { applicant: Applicant }>) => {
          setApplicantsByJob((prev) => ({ ...prev, [job.id]: data }));
        })
        .catch(() => {});
    });
  }, [jobs]);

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

  const handlePriorityUpdate = async (jobId: string, priority: HiringPriority) => {
    try {
      const response = await fetch(`/api/jobs/${jobId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ hiringPriority: priority }),
      });

      if (response.ok) {
        const updatedJob = await response.json();
        setJobs(jobs.map(job => (job.id === jobId ? updatedJob : job)));
        setEditingPriorityId(null);
      } else {
        const error = await response.json();
        alert(`Error: ${error.error}`);
      }
    } catch (error) {
      console.error('Failed to update hiring priority:', error);
      alert('Failed to update hiring priority');
    }
  };

  const handleAssignRecruiter = async (jobId: string, recruiter: string, manager: string) => {
    if (!recruiter && !manager) return;

    try {
      const res = await fetch(`/api/jobs/${jobId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recruiter, manager }),
      });

      if (res.ok) {
        setEditingRecruiterId(null);
        window.location.reload();
      } else {
        console.error("Failed to assign recruiter/manager");
      }
    } catch (err) {
      console.error("Error assigning recruiter/manager:", err);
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

  const getPriorityColor = (priority?: HiringPriority) => {
    switch (priority) {
      case 'critical':
        return '#d32f2f';
      case 'high':
        return '#f57c00';
      case 'medium':
        return '#fbc02d';
      case 'low':
        return '#388e3c';
      default:
        return '#757575';
    }
  };

  const getPriorityLabel = (priority?: HiringPriority) => {
    return priority ? priority.charAt(0).toUpperCase() + priority.slice(1) : 'Not Set';
  };

  return (
    <div>
      <header className="header">
        <nav className="nav">
          <Link href="/hr" className="nav-link">
            <h1>Agile Talent Recruitment</h1>
          </Link>
          <Link href="/hr" className="nav-link active">
            HR Dashboard
          </Link>
          <Link href="/hr/applicants" className="nav-link">
            Applicants
          </Link>
          <Link href="/requisition-status" className="nav-link">
            Requisition Status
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
                <div key={job.id}>
                  <div className="job-card">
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
                      <p><strong>Recruiter:</strong> {job.recruiter || "Not assigned"}</p>
                      <p><strong>Manager:</strong> {job.manager || "Not assigned"}</p>
                      <span className={`job-status ${getStatusClass(job.status)}`}>
                        {job.status.toUpperCase()}
                      </span>
                      <span style={{
                        padding: '0.25rem 0.75rem',
                        borderRadius: '4px',
                        backgroundColor: getPriorityColor(job.hiringPriority),
                        color: 'white',
                        fontSize: '0.85rem',
                        fontWeight: 'bold',
                        display: 'inline-block'
                      }}>
                        <strong>Hiring Priority:</strong> {getPriorityLabel(job.hiringPriority)}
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
                    {/* Applicants list */}
                    {(applicantsByJob[job.id]?.length ?? 0) > 0 && (
                      <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #e0e0e0' }}>
                        <strong>Applicants ({applicantsByJob[job.id].length})</strong>
                        <ul style={{ marginTop: '0.5rem', paddingLeft: '1.25rem' }}>
                          {applicantsByJob[job.id].map((item) => (
                            <li key={item.id} style={{ marginBottom: '0.25rem' }}>
                              {item.applicant.name} — {item.applicant.email}
                              {(item.resumeUrl || item.applicant.resumeUrl) && (
                                <a
                                  href={item.resumeUrl || item.applicant.resumeUrl!}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  style={{ marginLeft: '0.5rem', color: '#0070f3', fontSize: '0.9rem' }}
                                >
                                  Resume
                                </a>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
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
                        <button
                          onClick={() => {
                            setEditingRecruiterId(job.id);
                            setRecruiterInput(job.recruiter || "");
                            setManagerInput(job.manager || "");
                          }}
                          className="btn btn-primary"
                        >
                          Assign Recruiter/Manager
                        </button>
                        <button
                          onClick={() => {
                            setEditingPriorityId(job.id);
                            setPriorityInput(job.hiringPriority || 'medium');
                          }}
                          className="btn btn-primary"
                        >
                          Set Hiring Priority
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
                  {/* Recruiter assignment card goes here */}
                  {editingRecruiterId === job.id && (
                    <div
                      style={{
                        marginTop: "1.5rem",
                        marginBottom: "2rem",
                        padding: "1.25rem",
                        background: "#ffffff",
                        borderRadius: "10px",
                        border: "1px solid #e0e0e0",
                        boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
                        maxWidth: "500px"
                      }}
                    >
                      <h3 style={{ marginBottom: "1rem", fontSize: "1.1rem" }}>
                        Assign Recruiter/Manager
                      </h3>

                      <div className="form-group" style={{ marginBottom: "1rem" }}>
                        <label className="form-label">Recruiter Name</label>
                        <input
                          type="text"
                          className="form-input"
                          value={recruiterInput}
                          onChange={(e) => setRecruiterInput(e.target.value)}
                          placeholder="Enter recruiter name"
                          style={{
                            width: "100%",
                            padding: "0.5rem",
                            borderRadius: "6px",
                            border: "1px solid #ccc"
                          }}
                        />
                      </div>
                      <div className="form-group" style={{ marginBottom: "1rem" }}>
                        <label className="form-label">Manager Name</label>
                        <input
                          type="text"
                          className="form-input"
                          value={managerInput}
                          onChange={(e) => setManagerInput(e.target.value)}
                          placeholder="Enter manager name"
                          style={{
                            width: "100%",
                            padding: "0.5rem",
                            borderRadius: "6px",
                            border: "1px solid #ccc"
                          }}
                        />
                      </div>

                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        <button
                          onClick={() => handleAssignRecruiter(job.id, recruiterInput, managerInput)}
                          className="btn btn-success"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditingRecruiterId(null)}
                          className="btn btn-secondary"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Hiring Priority form */}
                  {editingPriorityId === job.id && (
                    <div
                      style={{
                        marginTop: "1.5rem",
                        marginBottom: "2rem",
                        padding: "1.25rem",
                        background: "#ffffff",
                        borderRadius: "10px",
                        border: "1px solid #e0e0e0",
                        boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
                        maxWidth: "500px"
                      }}
                    >
                      <h3 style={{ marginBottom: "1rem", fontSize: "1.1rem" }}>
                        Set Hiring Priority
                      </h3>

                      <div className="form-group" style={{ marginBottom: "1rem" }}>
                        <label className="form-label">Priority Level</label>
                        <select
                          className="form-input"
                          value={priorityInput}
                          onChange={(e) => setPriorityInput(e.target.value as HiringPriority)}
                          style={{
                            width: "100%",
                            padding: "0.5rem",
                            borderRadius: "6px",
                            border: "1px solid #ccc",
                            fontSize: "1rem"
                          }}
                        >
                          <option value="low">Low</option>
                          <option value="medium">Medium</option>
                          <option value="high">High</option>
                          <option value="critical">Critical</option>
                        </select>
                      </div>

                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        <button
                          onClick={() => handlePriorityUpdate(job.id, priorityInput)}
                          className="btn btn-success"
                        >
                          Save Priority
                        </button>
                        <button
                          onClick={() => setEditingPriorityId(null)}
                          className="btn btn-secondary"
                        >
                          Cancel
                        </button>
                      </div>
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


