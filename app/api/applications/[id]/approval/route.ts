import { getApplicationById, updateApplicationApprovalStatus, updateApplicationRejectionReason } from '@/lib/store';
import { ApprovalStatus } from '@/types/job';
import { NextRequest, NextResponse } from 'next/server';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const resolvedParams = params instanceof Promise ? await params : params;
    const body = await request.json();
    const { approvalStatus, rejectionReason } = body;

    const validStatuses: ApprovalStatus[] = ['pending', 'approved', 'declined'];

    if (!approvalStatus || !validStatuses.includes(approvalStatus)) {
      return NextResponse.json(
        { error: 'Invalid approvalStatus. Use pending, approved, or declined' },
        { status: 400 }
      );
    }

    const app = getApplicationById(resolvedParams.id);
    if (!app) {
      return NextResponse.json({ error: 'Application not found' }, { status: 404 });
    }

    let updated = updateApplicationApprovalStatus(resolvedParams.id, approvalStatus);
    
    // If declining and rejection reason provided, update it
    if (approvalStatus === 'declined' && rejectionReason) {
      updated = updateApplicationRejectionReason(resolvedParams.id, rejectionReason) || updated;
    }

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Failed to update application approval', error);
    return NextResponse.json(
      { error: 'Failed to update application approval' },
      { status: 500 }
    );
  }
}
