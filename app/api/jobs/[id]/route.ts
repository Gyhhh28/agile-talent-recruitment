import { NextRequest, NextResponse } from 'next/server';
import { getJobPostingById, updateJobStatus } from '@/lib/store';
import { JobStatus } from '@/types/job';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const job = getJobPostingById(params.id);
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
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { status } = body;

    if (!status || !['open', 'filled', 'cancelled'].includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status. Must be: open, filled, or cancelled' },
        { status: 400 }
      );
    }

    const updatedJob = updateJobStatus(params.id, status as JobStatus);
    if (!updatedJob) {
      return NextResponse.json(
        { error: 'Job posting not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(updatedJob);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to update job posting' },
      { status: 500 }
    );
  }
}
