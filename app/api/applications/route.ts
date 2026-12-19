import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');

    const where: any = { userId: user.id };
    if (status && status !== 'ALL') {
      where.status = status;
    }

    const applications = await prisma.application.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
      include: {
        job: true,
        resume: true,
        answers: true,
        events: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    return NextResponse.json({
      success: true,
      applications,
    });
  } catch (error: any) {
    console.error('Error fetching applications:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { jobId, status = 'SAVED', notes, coverLetter, resumeId, applicationMethod = 'MANUAL' } = body;

    if (!jobId) {
      return NextResponse.json({ success: false, error: 'jobId is required' }, { status: 400 });
    }

    const isApplied = status === 'APPLIED';
    const application = await prisma.application.upsert({
      where: {
        jobId,
      },
      update: {
        status,
        appliedAt: isApplied ? new Date() : undefined,
        notes: notes !== undefined ? notes : undefined,
        coverLetter: coverLetter !== undefined ? coverLetter : undefined,
        resumeId: resumeId || undefined,
        applicationMethod,
      },
      create: {
        jobId,
        userId: user.id,
        status,
        appliedAt: isApplied ? new Date() : undefined,
        notes,
        coverLetter,
        resumeId,
        applicationMethod,
      },
    });

    return NextResponse.json({
      success: true,
      application,
    });
  } catch (error: any) {
    console.error('Error creating/updating application:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
