import { NextRequest, NextResponse } from 'next/server';
import { getApplicantsByJobId } from '@/lib/store';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const resolvedParams = params instanceof Promise ? await params : params;
    const applicants = getApplicantsByJobId(resolvedParams.id);
    return NextResponse.json(applicants);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch applicants' },
      { status: 500 }
    );
  }
}
