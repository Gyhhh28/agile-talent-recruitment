import { NextRequest, NextResponse } from 'next/server';
import { getApplicationById, updateApplicationStage } from '@/lib/store';
import { ApplicationStage, ApplicationStageStatus } from '@/types/job';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const resolvedParams = params instanceof Promise ? await params : params;
    const body = await request.json();
    const { stage, stageStatus } = body;

    const validStages: ApplicationStage[] = [
      'applied', 'qualified', 'phone_screening', 'team_interviewing',
      'hiring_manager_interviewing', 'making_offer', 'thirty_day_onboarding', 'onboarded_hired'
    ];
    const validStatuses: ApplicationStageStatus[] = ['in_progress', 'ready_for_next'];

    if (stage != null && !validStages.includes(stage)) {
      return NextResponse.json(
        { error: 'Invalid stage' },
        { status: 400 }
      );
    }
    if (stageStatus != null && !validStatuses.includes(stageStatus)) {
      return NextResponse.json(
        { error: 'Invalid stageStatus. Use in_progress or ready_for_next' },
        { status: 400 }
      );
    }

    const app = getApplicationById(resolvedParams.id);
    if (!app) {
      return NextResponse.json({ error: 'Application not found' }, { status: 404 });
    }

    const updated = updateApplicationStage(resolvedParams.id, {
      ...(stage != null && { stage }),
      ...(stageStatus != null && { stageStatus }),
    });
    return NextResponse.json(updated);
  } catch (error) {
    console.error('Failed to update application', error);
    return NextResponse.json(
      { error: 'Failed to update application' },
      { status: 500 }
    );
  }
}
