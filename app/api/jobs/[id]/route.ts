import { NextRequest, NextResponse } from 'next/server';
import { getJobPostingById, updateJobStatus } from '@/lib/store';
import { JobStatus } from '@/types/job';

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
    // Handle both Next.js 14 (Promise) and older versions (direct object)
    const resolvedParams = params instanceof Promise ? await params : params;
    const body = await request.json();
    const { status } = body;

    if (!status || !['open', 'filled', 'cancelled'].includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status. Must be: open, filled, or cancelled' },
        { status: 400 }
      );
    }

    const updatedJob = updateJobStatus(resolvedParams.id, status as JobStatus);
    if (!updatedJob) {
      return NextResponse.json(
        { error: 'Job posting not found' },
        { status: 404 }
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
