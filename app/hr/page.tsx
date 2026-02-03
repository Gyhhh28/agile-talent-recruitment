'use client';

import { Applicant, JobPosting, JobStatus } from '@/types/job';
import { useAuth } from '@/lib/auth-context';
import { getStatusColor } from '@/app/utils/statusColor';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function HRDashboard() {
  const { role, logout } = useAuth();
  const router = useRouter();
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [applicantsByJob, setApplicantsByJob] = useState<Record<string, Applicant[]>>({});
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
  const [recruiterInput, setRecruiterInput] = useState('');
  const [managerInput, setManagerInput] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined' && role !== 'hr') {
      router.replace('/login');
    }
  }, [role, router]);

  useEffect(() => {
    fetchJobs();
  }, [filters]);

  useEffect(() => {
    jobs.forEach((job) => {
      fetch(`/api/jobs/${job.id}/applicants`)
        .then((r) => r.json())
        .then((data) => {
          setApplicantsByJob((prev) => ({ ...prev, [job.id]: data }));
        })
        .catch(() => {});
    });
  }, [jobs]);

  const fetchJobs = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.role) params.append('role', filters.role);
      if (filters.stage !== 'all') params.append('stage', filters.stage);
      if (filters.keywords) params.append('keywords', filters.keywords);

      const res = await fetch(`/api/jobs?${params.toString()}`);
      const data = await res.json();
      setJobs(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id: string, status: JobStatus) => {
    await fetch(`/api/jobs/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    fetchJobs();
  };

  const handleAssignRecruiter = async (jobId: string, recruiter: string, manager: string) => {
    await fetch(`/api/jobs/${jobId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ recruiter, manager }),
    });
    setEditingRecruiterId(null);
    fetchJobs();
  };

  if (role !== 'hr') return null;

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
        <h1 style={{ marginBottom: '2rem' }}>All Job Postings</h1>

        {loading ? (
          <p>Loading...</p>
        ) : (
          <div className="job-list">
            {jobs.map((job) => (
              <div key={job.id} className="job-card">
                <div className="job-title">{job.title}</div>

                <div className="job-meta">
                  <span><strong>Team:</strong> {job.team}</span>
                  <span><strong>Location:</strong> {job.location}</span>

                  {/* ✅ Color coded stage */}
                  <span
                    style={{
                      backgroundColor: getStatusColor(job.status),
                      color: '#fff',
                      padding: '4px 12px',
                      borderRadius: '999px',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                    }}
                  >
                    {job.status.toUpperCase()}
                  </span>
                </div>

                <div className="job-requirements">
                  <strong>Requirements:</strong>
                  <p>{job.requirements}</p>
                </div>

                {job.status === 'open' && (
                  <div className="btn-group">
                    <button
                      className="btn btn-success"
                      onClick={() => handleStatusUpdate(job.id, 'filled')}
                    >
                      Mark Filled
                    </button>
                    <button
                      className="btn btn-danger"
                      onClick={() => handleStatusUpdate(job.id, 'cancelled')}
                    >
                      Cancel
                    </button>
                  </div>
                )}

                {editingRecruiterId === job.id && (
                  <div style={{ marginTop: '1rem' }}>
                    <input
                      className="form-input"
                      placeholder="Recruiter"
                      value={recruiterInput}
                      onChange={(e) => setRecruiterInput(e.target.value)}
                    />
                    <input
                      className="form-input"
                      placeholder="Manager"
                      value={managerInput}
                      onChange={(e) => setManagerInput(e.target.value)}
                    />
                    <button
                      className="btn btn-primary"
                      onClick={() =>
                        handleAssignRecruiter(job.id, recruiterInput, managerInput)
                      }
                    >
                      Save
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
