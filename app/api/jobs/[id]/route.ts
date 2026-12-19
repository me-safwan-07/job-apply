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
    const userId = user?.id;

    const job = await prisma.job.findUnique({
      where: { id },
      include: {
        analyses: true,
        matches: userId ? { where: { userId } } : false,
        applications: userId ? { where: { userId } } : false,
        coldEmails: userId ? { where: { userId } } : false,
      },
    });

    if (!job) {
      return NextResponse.json({ success: false, error: 'Job not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      job: {
        ...job,
        analysis: job.analyses[0] || null,
        match: job.matches[0] || null,
        application: job.applications[0] || null,
        coldEmail: job.coldEmails[0] || null,
      },
    });
  } catch (error: any) {
    console.error('Error fetching job details:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
