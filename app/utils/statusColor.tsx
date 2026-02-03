import { JobStatus } from '@/types/job';

export const STATUS_COLOR_MAP: Record<JobStatus, string> = {
  open: '#10b981',       // green
  filled: '#8b5cf6',     // purple
  cancelled: '#ef4444',  // red
};

export function getStatusColor(status: JobStatus) {
  return STATUS_COLOR_MAP[status] || '#6b7280';
}
