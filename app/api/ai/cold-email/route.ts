import { NextRequest, NextResponse } from 'next/server';
import { generateColdEmail } from '@/lib/ai/cold-email';
import { emailService } from '@/lib/email/email-service';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { getCompanyEmailInfo } from '@/lib/utils/company-email';

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const jobId = searchParams.get('jobId');

    if (!jobId) {
      return NextResponse.json({ success: false, error: 'jobId query parameter required' }, { status: 400 });
    }

    const job = await prisma.job.findUnique({
      where: { id: jobId },
      select: {
        id: true,
        title: true,
        companyName: true,
        companyWebsite: true,
        jobPosterName: true,
        jobPosterTitle: true,
      },
    });

    if (!job) {
      return NextResponse.json({ success: false, error: 'Job not found' }, { status: 404 });
    }

    const emailInfo = getCompanyEmailInfo(job.companyWebsite, job.companyName);

    return NextResponse.json({
      success: true,
      jobId: job.id,
      companyName: job.companyName,
      companyWebsite: job.companyWebsite,
      domain: emailInfo.domain,
      primaryEmail: emailInfo.primaryEmail,
      suggestedEmails: emailInfo.suggestedEmails,
    });
  } catch (error: any) {
    console.error('Error fetching company email info:', error);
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
    const { jobId, recipientEmail, customNotes, sendImmediately = false } = body;

    if (!jobId) {
      return NextResponse.json({ success: false, error: 'jobId is required' }, { status: 400 });
    }

    const result = await generateColdEmail({
      userId: user.id,
      jobId,
      recipientEmail,
      customNotes,
    });

    let sendResult = null;
    if (sendImmediately && result.emailId) {
      sendResult = await emailService.sendEmail(result.emailId);
    }

    return NextResponse.json({
      success: true,
      ...result,
      sent: !!sendResult?.success,
      sendResult,
    });
  } catch (error: any) {
    console.error('Error generating cold email:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
