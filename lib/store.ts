import { EmploymentType, JobPosting, JobStatus } from '@/types/job';

// In-memory store for job postings
// In production, this would be replaced with a database
let jobPostings: JobPosting[] = [
  // Sample data for development
  {
    id: '1',
    title: 'Senior Software Engineer',
    requirements: '5+ years of experience, React, TypeScript, Node.js',
    team: 'Engineering',
    employmentType: 'full-time',
    location: 'San Francisco, CA',
    status: 'open',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'Product Manager',
    requirements: '3+ years of PM experience, Agile methodology',
    team: 'Product',
    employmentType: 'full-time',
    location: 'New York, NY',
    status: 'open',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export function getAllJobPostings(): JobPosting[] {
  return jobPostings;
}

export function getJobPostingById(id: string): JobPosting | undefined {
  return jobPostings.find(job => job.id === id);
}

export function getOpenJobPostings(): JobPosting[] {
  return jobPostings.filter(job => job.status === 'open');
}

export function createJobPosting(
  title: string,
  requirements: string,
  team: string,
  employmentType: EmploymentType,
  location: string
): JobPosting {
  const newJob: JobPosting = {
    id: Date.now().toString(),
    title,
    requirements,
    team,
    employmentType,
    location,
    status: 'open',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  jobPostings.push(newJob);
  return newJob;
}

export function updateJobStatus(id: string, status: JobStatus): JobPosting | null {
  const job = jobPostings.find(j => j.id === id);
  if (!job) {
    return null;
  }
  job.status = status;
  job.updatedAt = new Date().toISOString();
  return job;
}
