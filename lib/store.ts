import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import path from 'path';

import { hashPassword } from '@/lib/auth';
import {
    Applicant,
    Application,
    ApplicationStage,
    ApplicationStageStatus,
    ApprovalStatus,
    EmploymentType,
    HiringPriority,
    JobPosting,
    JobStatus,
} from '@/types/job';

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'store.json');

const DEFAULT_JOBS: JobPosting[] = [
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

/** Seed applicants and applications for demo when no data file exists */
function getSeedApplicants(): Applicant[] {
  const now = new Date().toISOString();
  const pw = hashPassword('password123');
  return [
    { id: 'seed-1', name: 'Alex Chen', email: 'alex.chen@example.com', passwordHash: pw, resumeUrl: null, createdAt: now, updatedAt: now },
    { id: 'seed-2', name: 'Jordan Lee', email: 'jordan.lee@example.com', passwordHash: pw, resumeUrl: null, createdAt: now, updatedAt: now },
    { id: 'seed-3', name: 'Sam Rivera', email: 'sam.rivera@example.com', passwordHash: pw, resumeUrl: null, createdAt: now, updatedAt: now },
    { id: 'seed-4', name: 'Morgan Taylor', email: 'morgan.taylor@example.com', passwordHash: pw, resumeUrl: null, createdAt: now, updatedAt: now },
    { id: 'seed-5', name: 'Casey Kim', email: 'casey.kim@example.com', passwordHash: pw, resumeUrl: null, createdAt: now, updatedAt: now },
    { id: 'seed-6', name: 'Riley Davis', email: 'riley.davis@example.com', passwordHash: pw, resumeUrl: null, createdAt: now, updatedAt: now },
  ];
}

function getSeedApplications(): Application[] {
  const now = new Date().toISOString();
  return [
    { id: 'app-1', jobId: '1', applicantId: 'seed-1', appliedAt: now, stage: 'applied', stageStatus: 'in_progress', updatedAt: now },
    { id: 'app-2', jobId: '1', applicantId: 'seed-2', appliedAt: now, stage: 'qualified', stageStatus: 'ready_for_next', updatedAt: now },
    { id: 'app-3', jobId: '1', applicantId: 'seed-3', appliedAt: now, stage: 'phone_screening', stageStatus: 'in_progress', updatedAt: now },
    { id: 'app-4', jobId: '1', applicantId: 'seed-4', appliedAt: now, stage: 'team_interviewing', stageStatus: 'ready_for_next', updatedAt: now },
    { id: 'app-5', jobId: '1', applicantId: 'seed-5', appliedAt: now, stage: 'hiring_manager_interviewing', stageStatus: 'in_progress', updatedAt: now },
    { id: 'app-6', jobId: '2', applicantId: 'seed-1', appliedAt: now, stage: 'applied', stageStatus: 'in_progress', updatedAt: now },
    { id: 'app-7', jobId: '2', applicantId: 'seed-6', appliedAt: now, stage: 'making_offer', stageStatus: 'ready_for_next', updatedAt: now },
    { id: 'app-8', jobId: '2', applicantId: 'seed-3', appliedAt: now, stage: 'thirty_day_onboarding', stageStatus: 'in_progress', updatedAt: now },
    { id: 'app-9', jobId: '2', applicantId: 'seed-4', appliedAt: now, stage: 'onboarded_hired', stageStatus: 'in_progress', updatedAt: now },
  ];
}

let jobPostings: JobPosting[] = [];
let applicants: Applicant[] = [];
let applications: Application[] = [];

function loadStore() {
  try {
    if (existsSync(DATA_FILE)) {
      const raw = readFileSync(DATA_FILE, 'utf8');
      const data = JSON.parse(raw);
      jobPostings = Array.isArray(data.jobPostings) ? data.jobPostings : [...DEFAULT_JOBS];
      applicants = Array.isArray(data.applicants) ? data.applicants : [];
      applications = Array.isArray(data.applications) ? data.applications : [];
      // Normalize applicants from old data (ensure passwordHash, updatedAt)
      applicants = applicants.map((a: Applicant) => ({
        ...a,
        passwordHash: a.passwordHash ?? '',
        updatedAt: a.updatedAt ?? a.createdAt ?? new Date().toISOString(),
      }));
      // Normalize applications (ensure stage, stageStatus, updatedAt)
      applications = applications.map((app: Application) => ({
        ...app,
        stage: app.stage ?? 'applied',
        stageStatus: app.stageStatus ?? 'in_progress',
        updatedAt: app.updatedAt ?? app.appliedAt ?? new Date().toISOString(),
      }));
    } else {
      jobPostings = [...DEFAULT_JOBS];
      applicants = [];
      applications = [];
    }
    // Always merge seed applicants and applications so they are always present
    const seedApplicants = getSeedApplicants();
    const seedApplications = getSeedApplications();
    const applicantIds = new Set(applicants.map((a) => a.id));
    for (const a of seedApplicants) {
      if (!applicantIds.has(a.id)) {
        applicants.push(a);
        applicantIds.add(a.id);
      }
    }
    const applicationIds = new Set(applications.map((app) => app.id));
    for (const app of seedApplications) {
      if (!applicationIds.has(app.id)) {
        applications.push(app);
        applicationIds.add(app.id);
      }
    }
  } catch {
    jobPostings = [...DEFAULT_JOBS];
    applicants = getSeedApplicants();
    applications = getSeedApplications();
  }
}

function persistStore() {
  try {
    if (!existsSync(DATA_DIR)) {
      mkdirSync(DATA_DIR, { recursive: true });
    }
    writeFileSync(
      DATA_FILE,
      JSON.stringify({ jobPostings, applicants, applications }, null, 2),
      'utf8'
    );
  } catch (err) {
    console.error('Failed to persist store:', err);
  }
}

loadStore();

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
  persistStore();
  return newJob;
}

export function updateJobStatus(id: string, status: JobStatus): JobPosting | null {
  const job = jobPostings.find(j => j.id === id);
  if (!job) {
    return null;
  }
  job.status = status;
  job.updatedAt = new Date().toISOString();
  persistStore();
  return job;
}

export function updateJobHiringPriority(id: string, hiringPriority: HiringPriority): JobPosting | null {
  const job = jobPostings.find(j => j.id === id);
  if (!job) {
    return null;
  }
  job.hiringPriority = hiringPriority;
  job.updatedAt = new Date().toISOString();
  persistStore();
  return job;
}

export function filterJobPostings(
  jobs: JobPosting[],
  filters: {
    role?: string;
    stage?: JobStatus | 'all';
    keywords?: string;
  }
): JobPosting[] {
  let filtered = [...jobs];

  if (filters.role && filters.role.trim() !== '') {
    filtered = filtered.filter(job =>
      job.team.toLowerCase().includes(filters.role!.toLowerCase())
    );
  }

  if (filters.stage && filters.stage !== 'all') {
    filtered = filtered.filter(job => job.status === filters.stage);
  }

  if (filters.keywords && filters.keywords.trim() !== '') {
    const keywordLower = filters.keywords.toLowerCase();
    filtered = filtered.filter(job =>
      job.title.toLowerCase().includes(keywordLower) ||
      job.requirements.toLowerCase().includes(keywordLower) ||
      job.team.toLowerCase().includes(keywordLower)
    );
  }

  return filtered;
}

export function getApplicantById(id: string): Applicant | undefined {
  return applicants.find(a => a.id === id);
}

export function getApplicantByEmail(email: string): Applicant | undefined {
  return applicants.find(a => a.email.toLowerCase() === email.toLowerCase());
}

export function createApplicant(
  name: string,
  email: string,
  passwordHash: string,
  resumeUrl: string | null
): Applicant {
  const now = new Date().toISOString();
  const applicant: Applicant = {
    id: Date.now().toString(),
    name,
    email,
    passwordHash,
    resumeUrl,
    createdAt: now,
    updatedAt: now,
  };
  applicants.push(applicant);
  persistStore();
  return applicant;
}

export function updateApplicant(
  id: string,
  updates: { name?: string; email?: string; resumeUrl?: string | null; passwordHash?: string }
): Applicant | null {
  const applicant = applicants.find(a => a.id === id);
  if (!applicant) return null;
  if (updates.name != null) applicant.name = updates.name;
  if (updates.email != null) applicant.email = updates.email;
  if (updates.resumeUrl !== undefined) applicant.resumeUrl = updates.resumeUrl;
  if (updates.passwordHash != null) applicant.passwordHash = updates.passwordHash;
  applicant.updatedAt = new Date().toISOString();
  persistStore();
  return applicant;
}

export function getApplicationsByJobId(jobId: string): Application[] {
  return applications.filter(a => a.jobId === jobId).map(normalizeApplication);
}

export function getApplicantsByJobId(jobId: string): Applicant[] {
  const appIds = getApplicationsByJobId(jobId).map(a => a.applicantId);
  return appIds
    .map(id => getApplicantById(id))
    .filter((a): a is Applicant => a != null);
}

const DEFAULT_STAGE: ApplicationStage = 'applied';
const DEFAULT_STAGE_STATUS: ApplicationStageStatus = 'in_progress';

function normalizeApplication(app: Application): Application {
  return {
    ...app,
    stage: app.stage ?? DEFAULT_STAGE,
    stageStatus: app.stageStatus ?? DEFAULT_STAGE_STATUS,
    updatedAt: app.updatedAt ?? app.appliedAt ?? new Date().toISOString(),
  };
}

export function applyForJob(jobId: string, applicantId: string, resumeUrl?: string | null): Application | null {
  const job = getJobPostingById(jobId);
  const applicant = getApplicantById(applicantId);
  if (!job || job.status !== 'open' || !applicant) return null;
  const existing = applications.find(a => a.jobId === jobId && a.applicantId === applicantId);
  if (existing) return existing;
  const now = new Date().toISOString();
  const application: Application = {
    id: Date.now().toString(),
    jobId,
    applicantId,
    appliedAt: now,
    stage: DEFAULT_STAGE,
    stageStatus: DEFAULT_STAGE_STATUS,
    resumeUrl: resumeUrl ?? null,
    updatedAt: now,
  };
  applications.push(application);
  persistStore();
  return application;
}

export function getApplicationsByApplicantId(applicantId: string): Application[] {
  return applications.filter(a => a.applicantId === applicantId).map(normalizeApplication);
}

export function getApplicationsWithApplicantsByJobId(jobId: string): Array<Application & { applicant: Applicant }> {
  return getApplicationsByJobId(jobId)
    .map(app => {
      const applicant = getApplicantById(app.applicantId);
      if (!applicant) return null;
      return { ...app, applicant };
    })
    .filter((a): a is Application & { applicant: Applicant } => a != null);
}

export function getAllApplications(): Application[] {
  return applications.map(normalizeApplication);
}

export interface ApplicationWithDetails extends Application {
  applicant: Applicant;
  job: JobPosting;
}

export function getAllApplicationsWithDetails(): ApplicationWithDetails[] {
  return applications.map(app => {
    const applicant = getApplicantById(app.applicantId);
    const job = getJobPostingById(app.jobId);
    if (!applicant || !job) return null;
    return { ...normalizeApplication(app), applicant, job };
  }).filter((a): a is ApplicationWithDetails => a != null);
}

export function getApplicationById(id: string): Application | undefined {
  const app = applications.find(a => a.id === id);
  return app ? normalizeApplication(app) : undefined;
}

export function updateApplicationStage(
  id: string,
  updates: { stage?: ApplicationStage; stageStatus?: ApplicationStageStatus }
): Application | null {
  const app = applications.find(a => a.id === id);
  if (!app) return null;
  if (updates.stage != null) app.stage = updates.stage;
  if (updates.stageStatus != null) app.stageStatus = updates.stageStatus;
  app.updatedAt = new Date().toISOString();
  persistStore();
  return normalizeApplication(app);
}

export function updateApplicationApprovalStatus(
  id: string,
  approvalStatus: ApprovalStatus
): Application | null {
  const app = applications.find(a => a.id === id);
  if (!app) return null;
  app.approvalStatus = approvalStatus;
  app.approvalDate = new Date().toISOString();
  app.updatedAt = new Date().toISOString();
  persistStore();
  return normalizeApplication(app);
}

export function updateApplicationRejectionReason(
  id: string,
  rejectionReason: string
): Application | null {
  const app = applications.find(a => a.id === id);
  if (!app) return null;
  app.rejectionReason = rejectionReason;
  app.updatedAt = new Date().toISOString();
  persistStore();
  return normalizeApplication(app);
}

export function persistStoreAfterJobUpdate() {
  persistStore();
}
