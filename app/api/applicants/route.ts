import { NextRequest, NextResponse } from 'next/server';
import { hashPassword } from '@/lib/auth';
import { createApplicant, getApplicantByEmail } from '@/lib/store';

function sanitizeApplicant(applicant: { id: string; name: string; email: string; resumeUrl: string | null; createdAt: string; updatedAt: string }) {
  const { id, name, email, resumeUrl, createdAt, updatedAt } = applicant;
  return { id, name, email, resumeUrl, createdAt, updatedAt };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, password, resumeUrl } = body;

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: 'Missing required fields: name, email, password' },
        { status: 400 }
      );
    }

    if (getApplicantByEmail(email)) {
      return NextResponse.json(
        { error: 'An account with this email already exists. Please log in.' },
        { status: 409 }
      );
    }

    const applicant = createApplicant(name, email, hashPassword(password), resumeUrl || null);
    return NextResponse.json(sanitizeApplicant(applicant), { status: 201 });
  } catch (error) {
    console.error('Failed to create applicant', error);
    return NextResponse.json(
      { error: 'Failed to create profile' },
      { status: 500 }
    );
  }
}
