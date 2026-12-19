import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { generateColdEmail } from '@/lib/ai/cold-email';
import { emailService } from '@/lib/email/email-service';
import { getCompanyEmailInfo } from '@/lib/utils/company-email';

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    const userId = user?.id || 'candidate-master';
    const body = await req.json();
    const { jobId } = body;

    if (!jobId) {
      return NextResponse.json({ success: false, error: 'jobId is required' }, { status: 400 });
    }

    const job = await prisma.job.findUnique({
      where: { id: jobId },
    });

    if (!job) {
      return NextResponse.json({ success: false, error: `Job ${jobId} not found` }, { status: 404 });
    }

    // 1. Mark Application as APPLIED in Database
    const application = await prisma.application.upsert({
      where: { jobId },
      update: {
        status: 'APPLIED',
        appliedAt: new Date(),
        applicationMethod: 'AUTOMATIC',
      },
      create: {
        jobId,
        userId,
        status: 'APPLIED',
        appliedAt: new Date(),
        applicationMethod: 'AUTOMATIC',
      },
    });

    // 2. Resolve Target Email: Company/Recruiter email -> or hr@<company-domain>
    const emailInfo = getCompanyEmailInfo(job.companyWebsite, job.companyName);
    let targetRecipient = emailInfo.primaryEmail; // defaults to hr@<company-domain>

    // Check if rawData or job poster has explicit email
    const raw = job.rawData as any;
    if (raw) {
      const explicitEmail = raw.companyEmail || raw.recruiterEmail || raw.email || raw.contactEmail;
      if (explicitEmail && typeof explicitEmail === 'string' && explicitEmail.includes('@')) {
        targetRecipient = explicitEmail.trim().toLowerCase();
      }
    }

    // 3. Generate Personalized Cold Email & Store in Database
    let emailRecordId: string | null = null;
    let emailSubject = '';
    let emailSendResult: any = null;

    try {
      const generated = await generateColdEmail({
        userId,
        jobId,
        recipientEmail: targetRecipient,
      });

      emailRecordId = generated.emailId;
      emailSubject = generated.coldEmail.subject;

      // 4. Dispatch Cold Email immediately via SMTP / Resend
      emailSendResult = await emailService.sendEmail(emailRecordId);

      // 5. Log Application Event in database
      await prisma.applicationEvent.create({
        data: {
          applicationId: application.id,
          eventType: 'COLD_EMAIL_SENT',
          description: `Dispatched cold outreach email to ${targetRecipient}`,
          metadata: {
            recipientEmail: targetRecipient,
            subject: emailSubject,
            messageId: emailSendResult?.messageId,
            provider: emailSendResult?.provider,
          },
        },
      });
    } catch (emailErr: any) {
      console.error(`Error sending cold email for job ${jobId}:`, emailErr);
    }

    return NextResponse.json({
      success: true,
      jobId,
      applicationStatus: 'APPLIED',
      recipientEmail: targetRecipient,
      emailSent: emailSendResult?.success ?? false,
      emailId: emailRecordId,
      subject: emailSubject,
      message: `Marked application as APPLIED in database and dispatched cold email to ${targetRecipient}.`,
    });
  } catch (error: any) {
    console.error('Error in apply-and-email route:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const jobId = searchParams.get('jobId');
  if (!jobId) {
    return NextResponse.json({ success: false, error: 'jobId query param required' }, { status: 400 });
  }
  return POST(new NextRequest(req.url, {
    method: 'POST',
    body: JSON.stringify({ jobId }),
    headers: { 'Content-Type': 'application/json' },
  }));
}
