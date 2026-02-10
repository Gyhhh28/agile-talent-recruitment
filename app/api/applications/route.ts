import { NextRequest, NextResponse } from 'next/server';
import { applyForJob } from '@/lib/store';
import { getApplicationsByApplicantId } from '@/lib/store';

export async function GET(request: NextRequest) {
  const applicantId = request.nextUrl.searchParams.get('applicantId');
  if (!applicantId) {
    return NextResponse.json(
      { error: 'Missing applicantId' },
      { status: 400 }
    );
  }
  try {
    const applications = getApplicationsByApplicantId(applicantId);
    return NextResponse.json(applications);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch applications' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { jobId, applicantId, resumeUrl } = body;

    if (!jobId || !applicantId) {
      return NextResponse.json(
        { error: 'Missing required fields: jobId, applicantId' },
        { status: 400 }
      );
    }

    const application = applyForJob(jobId, applicantId, resumeUrl);
    if (!application) {
      return NextResponse.json(
        { error: 'Job not found, already filled, or applicant not found' },
        { status: 400 }
      );
    }

    return NextResponse.json(application, { status: 201 });
  } catch (error) {
    console.error('Failed to create application', error);
    return NextResponse.json(
      { error: 'Failed to submit application' },
      { status: 500 }
    );
  }
}
