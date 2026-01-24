import { NextRequest, NextResponse } from 'next/server';
import { getAllJobPostings, createJobPosting } from '@/lib/store';
import { JobPosting } from '@/types/job';

export async function GET() {
  try {
    const jobs = getAllJobPostings();
    return NextResponse.json(jobs);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch job postings' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, requirements, team } = body;

    if (!title || !requirements || !team) {
      return NextResponse.json(
        { error: 'Missing required fields: title, requirements, team' },
        { status: 400 }
      );
    }

    const newJob = createJobPosting(title, requirements, team);
    return NextResponse.json(newJob, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to create job posting' },
      { status: 500 }
    );
  }
}
