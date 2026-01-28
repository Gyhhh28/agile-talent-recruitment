export type JobStatus = 'open' | 'filled' | 'cancelled';
export type EmploymentType = 'full-time' | 'part-time' | 'contract' | 'internship';

export interface JobPosting {
  id: string;
  title: string;
  requirements: string;
  team: string;
  employmentType: EmploymentType;
  location: string;
  status: JobStatus;
  createdAt: string;
  updatedAt: string;
  recruiter?: string;
  manager?: string;
}
