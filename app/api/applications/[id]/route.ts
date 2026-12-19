import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    // Try finding by application id
    let application = await prisma.application.findUnique({
      where: { id },
      include: {
        job: true,
        resume: true,
        answers: true,
        events: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    // If not found by application id, check if id was actually a jobId!
    if (!application) {
      application = await prisma.application.findUnique({
        where: {
          jobId: id,
        },
        include: {
          job: true,
          resume: true,
          answers: true,
          events: {
            orderBy: { createdAt: 'desc' },
          },
        },
      });
    }

    // If still not found, check if job exists and create an application for it
    if (!application) {
      const job = await prisma.job.findUnique({ where: { id } });
      if (job) {
        const defaultResume = await prisma.resume.findFirst({
          where: { userId: user.id, isDefault: true },
        });

        application = await prisma.application.create({
          data: {
            jobId: job.id,
            userId: user.id,
            resumeId: defaultResume?.id,
            status: 'READY',
            applicationMethod: 'MANUAL',
            applicationUrl: job.applyUrl || job.link,
          },
          include: {
            job: true,
            resume: true,
            answers: true,
            events: true,
          },
        });
      }
    }

    if (!application) {
      return NextResponse.json({ success: false, error: 'Application not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      application,
    });
  } catch (error: any) {
    console.error('Error fetching application by ID:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
