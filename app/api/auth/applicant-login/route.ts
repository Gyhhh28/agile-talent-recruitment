import { NextRequest, NextResponse } from 'next/server';
import { verifyPassword } from '@/lib/auth';
import { getApplicantByEmail } from '@/lib/store';

function sanitizeApplicant(applicant: { id: string; name: string; email: string; resumeUrl: string | null; createdAt: string; updatedAt: string }) {
  const { id, name, email, resumeUrl, createdAt, updatedAt } = applicant;
  return { id, name, email, resumeUrl, createdAt, updatedAt };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    const applicant = getApplicantByEmail(email);
    if (!applicant) {
      return NextResponse.json(
        { error: 'No account found with this email' },
        { status: 401 }
      );
    }

    if (!verifyPassword(password, applicant.passwordHash)) {
      return NextResponse.json(
        { error: 'Incorrect password' },
        { status: 401 }
      );
    }

    return NextResponse.json(sanitizeApplicant(applicant));
  } catch (error) {
    console.error('Applicant login failed', error);
    return NextResponse.json(
      { error: 'Login failed' },
      { status: 500 }
    );
  }
}
