import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { checklist, status, notes, confirmationUrl } = body;

    const updated = await prisma.application.update({
      where: { id },
      data: {
        checklist: checklist || undefined,
        status: status || undefined,
        notes: notes !== undefined ? notes : undefined,
        confirmationUrl: confirmationUrl || undefined,
        appliedAt: status === 'APPLIED' ? new Date() : undefined,
      },
    });

    await prisma.applicationEvent.create({
      data: {
        applicationId: id,
        eventType: 'MANUAL_CHECKLIST_UPDATE',
        description: `Application status updated to ${updated.status}`,
        metadata: { checklist, status },
      },
    });

    return NextResponse.json({
      success: true,
      application: updated,
    });
  } catch (error: any) {
    console.error('Error updating manual application:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
