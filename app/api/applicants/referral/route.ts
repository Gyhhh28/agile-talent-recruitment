import { NextResponse } from 'next/server';
import { createApplicant } from '@/lib/store';

interface ReferralRequestBody {
  name: string;
  email: string;
  resumeUrl?: string | null;
}

export async function POST(req: Request) {
  try {
    const body: ReferralRequestBody = await req.json();

    if (!body.name || !body.email) {
      return NextResponse.json({ error: 'Name and email are required.' }, { status: 400 });
    }


    const defaultPasswordHash = 'hashed-default-password'; 

    const newApplicant = createApplicant(
      body.name,
      body.email,
      defaultPasswordHash,
      body.resumeUrl ?? null
    );

    return NextResponse.json({ message: 'Referral applicant created', applicant: newApplicant });
  } catch (err) {
    console.error('Failed to create referral applicant:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
