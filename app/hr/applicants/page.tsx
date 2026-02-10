'use client';

import { useAuth } from '@/lib/auth-context';
import type { ApplicationWithDetails } from '@/lib/store';
import type { ApplicationStage, ApplicationStageStatus, ApprovalStatus } from '@/types/job';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';


const STAGES: { value: ApplicationStage; label: string; color: string; bg: string }[] = [
  { value: 'applied', label: 'Applied', color: '#1e40af', bg: '#dbeafe' },
  { value: 'qualified', label: 'Qualified', color: '#0369a1', bg: '#e0f2fe' },
  { value: 'phone_screening', label: 'Phone Screening', color: '#0d9488', bg: '#ccfbf1' },
  { value: 'team_interviewing', label: 'Team Interviewing', color: '#15803d', bg: '#dcfce7' },
  { value: 'hiring_manager_interviewing', label: 'Hiring Manager Interviewing', color: '#ca8a04', bg: '#fef9c3' },
  { value: 'making_offer', label: 'Making Offer', color: '#c2410c', bg: '#ffedd5' },
  { value: 'thirty_day_onboarding', label: '30 Day Onboarding', color: '#9d174d', bg: '#fce7f3' },
  { value: 'onboarded_hired', label: 'Onboarded / Hired', color: '#166534', bg: '#bbf7d0' },
];

const STAGE_STATUS_OPTIONS: { value: ApplicationStageStatus; label: string }[] = [
  { value: 'in_progress', label: 'In progress' },
  { value: 'ready_for_next', label: 'Done, ready for next' },
];

function getStageStyle(stage: ApplicationStage) {
  return STAGES.find(s => s.value === stage) ?? STAGES[0];
}

export default function HRApplicantsPage() {
  const { role, logout } = useAuth();
  const router = useRouter();
  const [applications, setApplications] = useState<ApplicationWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  const [jobSortOrder, setJobSortOrder] = useState<"asc" | "desc">("asc");
  const [activeSort, setActiveSort] = useState<"name" | "job" | "date">("name");

  const [dateSortOrder, setDateSortOrder] = useState<"asc" | "desc">("asc");

  const [declineModalId, setDeclineModalId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState<string>("");

  const toggleSort = () => {
    setActiveSort("name");
    setSortOrder(prev => (prev === "asc" ? "desc" : "asc"));
  };

  const toggleJobSort = () => {
    setActiveSort("job");
    setJobSortOrder(prev => (prev === "asc" ? "desc" : "asc"));
  };

  const toggleDateSort = () => {
    setActiveSort("date");
    setDateSortOrder(prev => (prev === "asc" ? "desc" : "asc"));
  };


  const stageCounts = applications.reduce((acc, app) => {
    acc[app.stage] = (acc[app.stage] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  useEffect(() => {
    if (typeof window !== 'undefined' && role !== 'hr') {
      router.replace('/login');
      return;
    }
  }, [role, router]);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const res = await fetch('/api/hr/applications');
      const data = await res.json();
      setApplications(data);
    } catch (error) {
      console.error('Failed to fetch applications', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStageChange = async (applicationId: string, stage: ApplicationStage) => {
    setUpdatingId(applicationId);
    try {
      const res = await fetch(`/api/applications/${applicationId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage }),
      });
      if (res.ok) {
        const updated = await res.json();
        setApplications(prev =>
          prev.map(a => (a.id === applicationId ? { ...a, stage: updated.stage } : a))
        );
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const handleStageStatusChange = async (applicationId: string, stageStatus: ApplicationStageStatus) => {
    setUpdatingId(applicationId);
    try {
      const res = await fetch(`/api/applications/${applicationId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stageStatus }),
      });
      if (res.ok) {
        const updated = await res.json();
        setApplications(prev =>
          prev.map(a => (a.id === applicationId ? { ...a, stageStatus: updated.stageStatus } : a))
        );
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const handleApprovalChange = async (applicationId: string, approvalStatus: ApprovalStatus, reason?: string) => {
    setUpdatingId(applicationId);
    try {
      const res = await fetch(`/api/applications/${applicationId}/approval`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          approvalStatus,
          ...(reason && { rejectionReason: reason })
        }),
      });
      if (res.ok) {
        const updated = await res.json();
        setApplications(prev =>
          prev.map(a => (a.id === applicationId ? { ...a, approvalStatus: updated.approvalStatus, rejectionReason: updated.rejectionReason } : a))
        );
        setDeclineModalId(null);
        setRejectionReason("");
      }
    } finally {
      setUpdatingId(null);
    }
  };

  if (role !== 'hr') return null;

  const isUpdating = updatingId !== null;

  const sortedApplications = [...applications].sort((a, b) => {
    if (activeSort === "name") {
      const nameA = a.applicant.name.toLowerCase();
      const nameB = b.applicant.name.toLowerCase();
      return sortOrder === "asc" ? nameA.localeCompare(nameB) : nameB.localeCompare(nameA);
    }

    if (activeSort === "job") {
      const jobA = a.job.title.toLowerCase();
      const jobB = b.job.title.toLowerCase();
      return jobSortOrder === "asc" ? jobA.localeCompare(jobB) : jobB.localeCompare(jobA);
    }

    if (activeSort === "date") {
      const dateA = new Date(a.appliedAt).getTime();
      const dateB = new Date(b.appliedAt).getTime();
      return dateSortOrder === "asc" ? dateA - dateB : dateB - dateA;
    }
    return 0;
  });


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
          <Link href="/hr/applicants" className="nav-link active">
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
        <h1 style={{ marginBottom: '0.5rem' }}>Applicants pipeline</h1>
        <p style={{ color: '#666', marginBottom: '2rem' }}>
          View all applicants, the job they applied for, and move them through stages.
        </p>

        {/* Stage legend */}
        <div className="card" style={{ marginBottom: '2rem', padding: '1rem' }}>
          <div style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '1rem' }}>
            Number of applicants for each stage
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'nowrap',
              gap: '0.5rem',
              overflowX: 'auto',
              paddingBottom: '0.5rem',
              justifyContent: 'center',
            }}
          >
            {STAGES.map((s) => (
              <div
                key={s.value}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  padding: '0.5rem',
                  borderRadius: '6px',
                  backgroundColor: s.bg,
                  color: s.color,
                  width: '120px',
                  height: '80px',
                  textAlign: 'center',
                  fontWeight: '600',
                  flexShrink: 0,
                }}
              >
                <div style={{ fontSize: '0.8rem' }}>{s.label}</div>

                <div style={{ fontSize: '1.2rem' }}>
                  {stageCounts[s.value] || 0}
                </div>
              </div>

            ))}
          </div>

        </div>

        {loading ? (
          <p>Loading...</p>
        ) : applications.length === 0 ? (
          <div className="empty-state">
            <h2>No applications yet</h2>
            <p>Applicants will appear here once they apply for jobs.</p>
          </div>
        ) : (
          <div className="card" style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '800px' }}>
              <thead>
                <tr>
                  <th
                    onClick={toggleSort}
                    className="cursor-pointer select-none"
                    style={{
                      padding: '0.75rem',
                      fontWeight: '600',
                      fontSize: '0.8rem',
                      width: '110px',
                      color: activeSort === "name" ? '#374151' : '#6B7280',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    Applicant {sortOrder === "asc" ? "▲" : "▼"}
                  </th>

                  <th
                    style={{
                      padding: '0.75rem',
                      fontWeight: '600',
                      fontSize: '0.8rem',
                      width: '180px',
                      color: '#374151'
                    }}
                  >
                    Email
                  </th>

                  <th
                    onClick={toggleDateSort}
                    className="cursor-pointer select-none"
                    style={{
                      padding: '0.75rem',
                      fontWeight: '600',
                      fontSize: '0.8rem',
                      width: '90px',
                      color: activeSort === "date" ? '#374151' : '#6B7280',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    Date applied {dateSortOrder === "asc" ? "▲" : "▼"}
                  </th>
                  <th
                    onClick={toggleJobSort}
                    className="cursor-pointer select-none"
                    style={{
                      padding: '0.75rem',
                      fontWeight: '600',
                      fontSize: '0.8rem',
                      width: '130px',
                      color: activeSort === "job" ? '#374151' : '#6B7280',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    Job title {jobSortOrder === "asc" ? "▲" : "▼"}
                  </th>

                  <th
                    style={{
                      padding: '0.75rem',
                      fontWeight: '600',
                      color: '#374151',
                      fontSize: '0.8rem'
                    }}
                  >
                    Stage
                  </th>

                  <th
                    style={{
                      padding: '0.75rem',
                      fontWeight: '600',
                      color: '#374151',
                      fontSize: '0.8rem',
                      width: '110px'
                    }}
                  >
                    Stage status
                  </th>

                  <th
                    style={{
                      padding: '0.75rem',
                      fontWeight: '600',
                      color: '#374151',
                      fontSize: '0.8rem'
                    }}
                  >
                    Approval
                  </th>

                  <th
                    style={{
                      padding: '0.75rem',
                      fontWeight: '600',
                      color: '#374151',
                      fontSize: '0.8rem'
                    }}
                  >
                    Resume
                  </th>
                </tr>
              </thead>

              <tbody>
                {sortedApplications.map((app) => {
                  const stageStyle = getStageStyle(app.stage);
                  const isUpdating = updatingId === app.id;
                  return (
                    <tr key={app.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                      <td
                        style={{
                          padding: '0.75rem',
                          fontWeight: '500',
                          fontSize: '0.8rem',
                          width: '110px'
                        }}
                      >
                        {app.applicant.name}
                      </td>

                      <td style={{ padding: '0.75rem', color: '#6b7280', fontSize: '0.8rem', width: '180px' }}>
                        {app.applicant.email}
                      </td>
                      <td
                        style={{
                          padding: '0.75rem',
                          color: '#6b7280',
                          fontSize: '0.8rem',
                          width: '90px'
                        }}
                      >
                        {new Date(app.appliedAt).toLocaleDateString()}
                      </td>

                      <td
                        style={{
                          padding: '0.75rem',
                          fontSize: '0.8rem',
                          width: '130px'
                        }}
                      >
                        {app.job.title}
                      </td>

                      <td
                        style={{
                          padding: '0.75rem',
                          fontSize: '0.8rem',
                          width: '110px'
                        }}
                      >
                        <select
                          value={app.stage}
                          onChange={(e) => handleStageChange(app.id, e.target.value as ApplicationStage)}
                          disabled={isUpdating}
                          style={{
                            padding: '0.35rem 0.5rem',
                            borderRadius: '4px',
                            border: `1px solid ${stageStyle.color}`,
                            backgroundColor: stageStyle.bg,
                            color: stageStyle.color,
                            fontWeight: '500',
                            fontSize: '0.8rem',   // updated
                            cursor: 'pointer'
                          }}
                        >
                          {STAGES.map((s) => (
                            <option key={s.value} value={s.value}>
                              {s.label}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td
                        style={{
                          padding: '0.75rem',
                          maxWidth: '160px',
                          whiteSpace: 'normal',
                          fontSize: '0.8rem'
                        }}
                      >
                        <select
                          value={app.stageStatus}
                          onChange={(e) => handleStageStatusChange(app.id, e.target.value as ApplicationStageStatus)}
                          disabled={isUpdating}
                          style={{
                            padding: '0.35rem 0.5rem',
                            maxWidth: '180px',
                            fontSize: '0.8rem'   // updated
                          }}
                        >
                          {STAGE_STATUS_OPTIONS.map((o) => (
                            <option key={o.value} value={o.value}>
                              {o.label}
                            </option>
                          ))}
                        </select>

                        <span
                          style={{
                            marginLeft: '0.5rem',
                            fontSize: '0.8rem',   // updated
                            color: app.stageStatus === 'ready_for_next' ? '#15803d' : '#6b7280',
                            whiteSpace: 'normal'
                          }}
                        >
                          {app.stageStatus === 'ready_for_next' ? '✓ Ready' : '… In progress'}
                        </span>
                      </td>

                      <td style={{ padding: '0.75rem', fontSize: '0.8rem' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                          <button
                            onClick={() => handleApprovalChange(app.id, 'approved')}
                            disabled={isUpdating || app.approvalStatus === 'approved'}
                            style={{
                              padding: '0.4rem 0.8rem',
                              borderRadius: '4px',
                              border: 'none',
                              backgroundColor: app.approvalStatus === 'approved' ? '#dcfce7' : '#f0fdf4',
                              color: app.approvalStatus === 'approved' ? '#15803d' : '#22c55e',
                              fontWeight: '500',
                              fontSize: '0.8rem',
                              cursor: isUpdating || app.approvalStatus === 'approved' ? 'default' : 'pointer',
                              opacity: isUpdating || app.approvalStatus === 'approved' ? 0.6 : 1,
                            }}
                          >
                            ✓ Approve
                          </button>
                          <button
                            onClick={() => setDeclineModalId(app.id)}
                            disabled={isUpdating || app.approvalStatus === 'declined'}
                            style={{
                              padding: '0.4rem 0.8rem',
                              borderRadius: '4px',
                              border: 'none',
                              backgroundColor: app.approvalStatus === 'declined' ? '#fee2e2' : '#fef2f2',
                              color: app.approvalStatus === 'declined' ? '#dc2626' : '#ef4444',
                              fontWeight: '500',
                              fontSize: '0.8rem',
                              cursor: isUpdating || app.approvalStatus === 'declined' ? 'default' : 'pointer',
                              opacity: isUpdating || app.approvalStatus === 'declined' ? 0.6 : 1,
                            }}
                          >
                            ✕ Decline
                          </button>
                        </div>
                        {app.approvalStatus && (
                          <div style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.25rem' }}>
                            {app.approvalStatus === 'approved' && '✓ Approved'}
                            {app.approvalStatus === 'declined' && '✕ Declined'}
                            {app.approvalStatus === 'pending' && '⋯ Pending'}
                          </div>
                        )}
                        {app.rejectionReason && (
                          <div style={{ 
                            fontSize: '0.75rem', 
                            color: '#dc2626', 
                            marginTop: '0.5rem',
                            padding: '0.5rem',
                            backgroundColor: '#fee2e2',
                            borderRadius: '4px',
                            fontStyle: 'italic'
                          }}>
                            <strong>Reason:</strong> {app.rejectionReason}
                          </div>
                        )}
                      </td>
                      <td style={{ padding: '0.75rem' }}>
                        {(app.resumeUrl || app.applicant.resumeUrl) ? (
                          <a
                            href={app.resumeUrl || app.applicant.resumeUrl!}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: '#0070f3', fontSize: '0.9rem' }}
                          >
                            View
                          </a>
                        ) : (
                          <span style={{ color: '#9ca3af' }}>—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Rejection Reason Modal */}
        {declineModalId && (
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
                Decline Application
              </h2>
              <p style={{ marginBottom: '1.5rem', color: '#666' }}>
                Please provide a reason for declining this application (optional):
              </p>
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="e.g., Insufficient experience, Failed interview, Position filled, etc."
                style={{
                  width: '100%',
                  minHeight: '100px',
                  padding: '0.75rem',
                  borderRadius: '6px',
                  border: '1px solid #ccc',
                  fontSize: '0.95rem',
                  fontFamily: 'inherit',
                  marginBottom: '1.5rem',
                  boxSizing: 'border-box'
                }}
              />
              <div style={{
                display: 'flex',
                gap: '1rem',
                justifyContent: 'flex-end'
              }}>
                <button
                  onClick={() => {
                    setDeclineModalId(null);
                    setRejectionReason("");
                  }}
                  style={{
                    padding: '0.5rem 1.5rem',
                    borderRadius: '6px',
                    border: '1px solid #ccc',
                    backgroundColor: '#f9fafb',
                    color: '#374151',
                    fontSize: '0.95rem',
                    fontWeight: '500',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleApprovalChange(declineModalId, 'declined', rejectionReason)}
                  disabled={isUpdating}
                  style={{
                    padding: '0.5rem 1.5rem',
                    borderRadius: '6px',
                    border: 'none',
                    backgroundColor: '#ef4444',
                    color: 'white',
                    fontSize: '0.95rem',
                    fontWeight: '500',
                    cursor: isUpdating ? 'not-allowed' : 'pointer',
                    opacity: isUpdating ? 0.6 : 1
                  }}
                >
                  {isUpdating ? 'Declining...' : 'Confirm Decline'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div >
  );
}
