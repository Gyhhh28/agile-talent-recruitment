'use client';

import { JobPosting, JobStatus } from '@/types/job';
import { useAuth } from '@/lib/auth-context';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function RequisitionStatus() {
  const { role, logout } = useAuth();
  const router = useRouter();
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<JobStatus | 'all'>('all');

  useEffect(() => {
    if (typeof window !== 'undefined' && role !== 'hr') {
      router.replace('/login');
      return;
    }
  }, [role, router]);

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

  const filteredJobs = filterStatus === 'all' 
    ? jobs 
    : jobs.filter(job => job.status === filterStatus);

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

  const getStatusColor = (status: JobStatus) => {
    switch (status) {
      case 'open':
        return '#10b981';
      case 'filled':
        return '#8b5cf6';
      case 'cancelled':
        return '#ef4444';
      default:
        return '#6b7280';
    }
  };

  const getEmploymentTypeBadge = (employmentType: string) => {
    const badges: { [key: string]: string } = {
      'full-time': '#3b82f6',
      'part-time': '#f59e0b',
      'contract': '#10b981',
      'internship': '#ec4899',
    };
    return badges[employmentType] || '#6b7280';
  };

  const stats = {
    total: jobs.length,
    open: jobs.filter(j => j.status === 'open').length,
    filled: jobs.filter(j => j.status === 'filled').length,
    cancelled: jobs.filter(j => j.status === 'cancelled').length,
  };

  if (role !== 'hr') return null;

  return (
    <div>
      <header className="header">
        <nav className="nav">
          <Link href="/hr" className="nav-link">
            <h1>Agile Talent Recruitment</h1>
          </Link>
          <Link href="/hr" className="nav-link">
            HR Dashboard
          </Link>
          <Link href="/hr/applicants" className="nav-link">
            Applicants
          </Link>
          <Link href="/requisition-status" className="nav-link active">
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
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ marginBottom: '1rem' }}>Requisition Status</h1>
          <p style={{ color: '#666', marginBottom: '1.5rem' }}>
            Track the status of all job requisitions and their details
          </p>
        </div>

        {/* Statistics Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
          <div style={{ backgroundColor: '#f3f4f6', padding: '1.5rem', borderRadius: '8px', border: `2px solid ${getStatusColor('open')}` }}>
            <div style={{ fontSize: '0.875rem', color: '#666', marginBottom: '0.5rem' }}>Open Positions</div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: getStatusColor('open') }}>{stats.open}</div>
          </div>
          <div style={{ backgroundColor: '#f3f4f6', padding: '1.5rem', borderRadius: '8px', border: `2px solid ${getStatusColor('filled')}` }}>
            <div style={{ fontSize: '0.875rem', color: '#666', marginBottom: '0.5rem' }}>Filled Positions</div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: getStatusColor('filled') }}>{stats.filled}</div>
          </div>
          <div style={{ backgroundColor: '#f3f4f6', padding: '1.5rem', borderRadius: '8px', border: `2px solid ${getStatusColor('cancelled')}` }}>
            <div style={{ fontSize: '0.875rem', color: '#666', marginBottom: '0.5rem' }}>Cancelled Positions</div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: getStatusColor('cancelled') }}>{stats.cancelled}</div>
          </div>
          <div style={{ backgroundColor: '#f3f4f6', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6b7280' }}>
            <div style={{ fontSize: '0.875rem', color: '#666', marginBottom: '0.5rem' }}>Total Requisitions</div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#1f2937' }}>{stats.total}</div>
          </div>
        </div>

        {/* Filter Buttons */}
        <div style={{ marginBottom: '2rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button
            onClick={() => setFilterStatus('all')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '6px',
              border: 'none',
              cursor: 'pointer',
              backgroundColor: filterStatus === 'all' ? '#1f2937' : '#e5e7eb',
              color: filterStatus === 'all' ? '#fff' : '#1f2937',
              fontWeight: '500',
            }}
          >
            All
          </button>
          <button
            onClick={() => setFilterStatus('open')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '6px',
              border: 'none',
              cursor: 'pointer',
              backgroundColor: filterStatus === 'open' ? getStatusColor('open') : '#e5e7eb',
              color: filterStatus === 'open' ? '#fff' : '#1f2937',
              fontWeight: '500',
            }}
          >
            Open
          </button>
          <button
            onClick={() => setFilterStatus('filled')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '6px',
              border: 'none',
              cursor: 'pointer',
              backgroundColor: filterStatus === 'filled' ? getStatusColor('filled') : '#e5e7eb',
              color: filterStatus === 'filled' ? '#fff' : '#1f2937',
              fontWeight: '500',
            }}
          >
            Filled
          </button>
          <button
            onClick={() => setFilterStatus('cancelled')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '6px',
              border: 'none',
              cursor: 'pointer',
              backgroundColor: filterStatus === 'cancelled' ? getStatusColor('cancelled') : '#e5e7eb',
              color: filterStatus === 'cancelled' ? '#fff' : '#1f2937',
              fontWeight: '500',
            }}
          >
            Cancelled
          </button>
        </div>

        {/* Requisition Table */}
        {loading ? (
          <p>Loading...</p>
        ) : filteredJobs.length === 0 ? (
          <div className="empty-state">
            <h2>No requisitions found</h2>
            <p>
              {filterStatus === 'all'
                ? 'Create job postings to get started'
                : `No ${filterStatus} requisitions at the moment`}
            </p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
              backgroundColor: '#fff',
              borderRadius: '8px',
              overflow: 'hidden',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
            }}>
              <thead>
                <tr style={{ backgroundColor: '#f9fafb', borderBottom: '2px solid #e5e7eb' }}>
                  <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#1f2937' }}>Job Title</th>
                  <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#1f2937' }}>Team</th>
                  <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#1f2937' }}>Location</th>
                  <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#1f2937' }}>Employment Type</th>
                  <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#1f2937' }}>Status</th>
                  <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#1f2937' }}>Created</th>
                  <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#1f2937' }}>Updated</th>
                </tr>
              </thead>
              <tbody>
                {filteredJobs.map((job, index) => (
                  <tr
                    key={job.id}
                    style={{
                      borderBottom: '1px solid #e5e7eb',
                      backgroundColor: index % 2 === 0 ? '#fff' : '#f9fafb',
                    }}
                  >
                    <td style={{ padding: '1rem', color: '#1f2937', fontWeight: '500' }}>{job.title}</td>
                    <td style={{ padding: '1rem', color: '#6b7280' }}>{job.team}</td>
                    <td style={{ padding: '1rem', color: '#6b7280' }}>{job.location}</td>
                    <td style={{ padding: '1rem' }}>
                      <span
                        style={{
                          display: 'inline-block',
                          backgroundColor: getEmploymentTypeBadge(job.employmentType),
                          color: '#fff',
                          padding: '0.25rem 0.75rem',
                          borderRadius: '20px',
                          fontSize: '0.875rem',
                          fontWeight: '500',
                        }}
                      >
                        {job.employmentType.replace('-', ' ').split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                      </span>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <span
                        className={`job-status ${getStatusClass(job.status)}`}
                        style={{
                          display: 'inline-block',
                          backgroundColor: getStatusColor(job.status),
                          color: '#fff',
                          padding: '0.25rem 0.75rem',
                          borderRadius: '20px',
                          fontSize: '0.875rem',
                          fontWeight: '500',
                        }}
                      >
                        {job.status.toUpperCase()}
                      </span>
                    </td>
                    <td style={{ padding: '1rem', color: '#6b7280', fontSize: '0.875rem' }}>
                      {new Date(job.createdAt).toLocaleDateString()}
                    </td>
                    <td style={{ padding: '1rem', color: '#6b7280', fontSize: '0.875rem' }}>
                      {new Date(job.updatedAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
