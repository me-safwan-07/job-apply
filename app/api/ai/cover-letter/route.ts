import { NextRequest, NextResponse } from 'next/server';
import { generateCoverLetter } from '@/lib/ai/resume-analysis';
import { getCurrentUser } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { jobId } = body;

    if (!jobId) {
      return NextResponse.json({ success: false, error: 'jobId is required' }, { status: 400 });
    }

    const coverLetter = await generateCoverLetter({
      userId: user.id,
      jobId,
    });

    return NextResponse.json({
      success: true,
      coverLetter,
    });
  } catch (error: any) {
    console.error('Error generating cover letter:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
