import { NextResponse } from 'next/server';
import { getAllApplicationsWithDetails } from '@/lib/store';

export async function GET() {
  try {
    const applications = getAllApplicationsWithDetails();
    return NextResponse.json(applications);
  } catch (error) {
    console.error('Failed to fetch applications', error);
    return NextResponse.json(
      { error: 'Failed to fetch applications' },
      { status: 500 }
    );
  }
}
