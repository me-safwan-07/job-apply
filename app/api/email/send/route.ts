import { NextRequest, NextResponse } from 'next/server';
import { emailService } from '@/lib/email/email-service';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { getCompanyEmailInfo } from '@/lib/utils/company-email';

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { emailId, recipientEmail } = body;

    if (!emailId) {
      return NextResponse.json({ success: false, error: 'emailId is required' }, { status: 400 });
    }

    const email = await prisma.coldEmail.findUnique({
      where: { id: emailId },
      include: { job: true },
    });

    if (!email || email.userId !== user.id) {
      return NextResponse.json({ success: false, error: 'Cold email not found' }, { status: 404 });
    }

    // Determine target recipient: override in body > existing on record > hr@{domain}
    let targetRecipient = recipientEmail || email.recipientEmail;
    if (!targetRecipient) {
      const emailInfo = getCompanyEmailInfo(email.job?.companyWebsite, email.companyName);
      targetRecipient = emailInfo.primaryEmail;
    }

    if (targetRecipient !== email.recipientEmail) {
      await prisma.coldEmail.update({
        where: { id: emailId },
        data: { recipientEmail: targetRecipient },
      });
    }

    const result = await emailService.sendEmail(emailId);

    return NextResponse.json({
      success: result.success,
      recipientEmail: targetRecipient,
      result,
    });
  } catch (error: any) {
    console.error('Error sending cold email:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
