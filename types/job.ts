export type JobStatus = 'open' | 'filled' | 'cancelled';
export type EmploymentType = 'full-time' | 'part-time' | 'contract' | 'internship';
export type HiringPriority = 'low' | 'medium' | 'high' | 'critical';

export interface JobPosting {
  id: string;
  title: string;
  requirements: string;
  team: string;
  employmentType: EmploymentType;
  location: string;
  status: JobStatus;
  hiringPriority?: HiringPriority;
  createdAt: string;
  updatedAt: string;
  recruiter?: string;
  manager?: string;
}

export interface Applicant {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  resumeUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Pipeline stages for an application */
export type ApplicationStage =
  | 'applied'
  | 'qualified'
  | 'phone_screening'
  | 'team_interviewing'
  | 'hiring_manager_interviewing'
  | 'making_offer'
  | 'thirty_day_onboarding'
  | 'onboarded_hired';

/** Whether the applicant is in progress in this stage or done and ready to move */
export type ApplicationStageStatus = 'in_progress' | 'ready_for_next';

/** HR approval status for a candidate */
export type ApprovalStatus = 'pending' | 'approved' | 'declined';

export interface Application {
  id: string;
  jobId: string;
  applicantId: string;
  appliedAt: string;
  stage: ApplicationStage;
  stageStatus: ApplicationStageStatus;
  approvalStatus?: ApprovalStatus;
  approvalDate?: string;
  rejectionReason?: string;
  resumeUrl?: string | null;
  updatedAt: string;
}
