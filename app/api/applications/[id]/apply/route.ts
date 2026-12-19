import { NextRequest, NextResponse } from 'next/server';
import { applicationEngine } from '@/lib/application/application-engine';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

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

    let app = await prisma.application.findUnique({
      where: { id },
      include: { job: true },
    });

    if (!app) {
      app = await prisma.application.findUnique({
        where: {
          jobId: id,
        },
        include: { job: true },
      });
    }

    if (!app) {
      const job = await prisma.job.findUnique({ where: { id } });
      if (job) {
        app = await prisma.application.create({
          data: {
            jobId: job.id,
            userId: user.id,
            status: 'SAVED',
            applicationUrl: job.applyUrl || job.link,
          },
          include: { job: true },
        });
      }
    }

    if (!app) {
      return NextResponse.json({ success: false, error: 'Application or Job listing not found' }, { status: 404 });
    }

    const body = await req.json().catch(() => ({}));
    const { mode = 'AUTOMATIC', resumeId, coverLetter, dryRun = false, forceApply = false } = body;

    const result = await applicationEngine.processApplication({
      jobId: app.jobId,
      userId: user.id,
      mode,
      resumeId,
      coverLetter,
      dryRun,
      forceApply,
    });

    return NextResponse.json({
      success: true,
      result,
    });
  } catch (error: any) {
    console.error('Error in application apply execution:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
