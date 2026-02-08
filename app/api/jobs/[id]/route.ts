import { getJobPostingById, persistStoreAfterJobUpdate, updateJobHiringPriority, updateJobStatus } from '@/lib/store';
import { HiringPriority, JobStatus } from '@/types/job';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    // Handle both Next.js 14 (Promise) and older versions (direct object)
    const resolvedParams = params instanceof Promise ? await params : params;
    const job = getJobPostingById(resolvedParams.id);
    if (!job) {
      return NextResponse.json(
        { error: 'Job posting not found' },
        { status: 404 }
      );
    }
    return NextResponse.json(job);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch job posting' },
      { status: 500 }
    );
  }
}
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const resolvedParams = params instanceof Promise ? await params : params;
    const body = await request.json();

    const { status, recruiter, manager, hiringPriority } = body;

    let updatedJob = getJobPostingById(resolvedParams.id);

    if (updatedJob == null) {
      return NextResponse.json(
        { error: 'Job posting not found' },
        { status: 404 }
      );
    }

    // Update status if provided
    if (status) {
      if (!['open', 'filled', 'cancelled'].includes(status)) {
        return NextResponse.json(
          { error: 'Invalid status. Must be: open, filled, or cancelled' },
          { status: 400 }
        );
      }

      updatedJob = updateJobStatus(resolvedParams.id, status as JobStatus) || updatedJob;
    }

    // Update hiring priority if provided
    if (hiringPriority) {
      if (!['low', 'medium', 'high', 'critical'].includes(hiringPriority)) {
        return NextResponse.json(
          { error: 'Invalid hiring priority. Must be: low, medium, high, or critical' },
          { status: 400 }
        );
      }

      updatedJob = updateJobHiringPriority(resolvedParams.id, hiringPriority as HiringPriority) || updatedJob;
    }

    // Update recruiter if provided
    if (recruiter) {
      updatedJob.recruiter = recruiter;
    }
    // Update manager if provided
    if (manager) {
      updatedJob.manager = manager;
    }

    if (recruiter != null || manager != null) {
      persistStoreAfterJobUpdate();
    }

    if (!updatedJob) {
      return NextResponse.json(
        { error: 'Nothing to update' },
        { status: 400 }
      );
    }

    return NextResponse.json(updatedJob);
  } catch (error) {
    console.error('Error updating job posting:', error);
    return NextResponse.json(
      { error: 'Failed to update job posting' },
      { status: 500 }
    );
  }
}


