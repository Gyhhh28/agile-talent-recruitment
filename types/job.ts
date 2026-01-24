export type JobStatus = 'open' | 'filled' | 'cancelled';

export interface JobPosting {
  id: string;
  title: string;
  requirements: string;
  team: string;
  status: JobStatus;
  createdAt: string;
  updatedAt: string;
}
