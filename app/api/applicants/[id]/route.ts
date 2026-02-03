import { NextRequest, NextResponse } from 'next/server';
import { hashPassword, verifyPassword } from '@/lib/auth';
import { getApplicantById, updateApplicant } from '@/lib/store';

function sanitizeApplicant(applicant: { id: string; name: string; email: string; resumeUrl: string | null; createdAt: string; updatedAt: string }) {
  const { id, name, email, resumeUrl, createdAt, updatedAt } = applicant;
  return { id, name, email, resumeUrl, createdAt, updatedAt };
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const resolvedParams = params instanceof Promise ? await params : params;
    const applicant = getApplicantById(resolvedParams.id);
    if (!applicant) {
      return NextResponse.json({ error: 'Applicant not found' }, { status: 404 });
    }
    return NextResponse.json(sanitizeApplicant(applicant));
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch applicant' },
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
    const { name, email, resumeUrl, currentPassword, newPassword } = body;

    const applicant = getApplicantById(resolvedParams.id);
    if (!applicant) {
      return NextResponse.json({ error: 'Applicant not found' }, { status: 404 });
    }

    const updates: { name?: string; email?: string; resumeUrl?: string | null; passwordHash?: string } = {};
    if (name != null) updates.name = name;
    if (email != null) updates.email = email;
    if (resumeUrl !== undefined) updates.resumeUrl = resumeUrl;

    if (newPassword != null && newPassword.trim() !== '') {
      if (!currentPassword) {
        return NextResponse.json(
          { error: 'Current password is required to set a new password' },
          { status: 400 }
        );
      }
      if (!verifyPassword(currentPassword, applicant.passwordHash)) {
        return NextResponse.json(
          { error: 'Current password is incorrect' },
          { status: 401 }
        );
      }
      updates.passwordHash = hashPassword(newPassword);
    }

    const updated = updateApplicant(resolvedParams.id, updates);
    return updated ? NextResponse.json(sanitizeApplicant(updated)) : NextResponse.json({ error: 'Update failed' }, { status: 500 });
  } catch (error) {
    console.error('Failed to update applicant', error);
    return NextResponse.json(
      { error: 'Failed to update profile' },
      { status: 500 }
    );
  }
}
