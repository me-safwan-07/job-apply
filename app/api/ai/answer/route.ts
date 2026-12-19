import { NextRequest, NextResponse } from 'next/server';
import { generateApplicationAnswer } from '@/lib/ai/application-answer';
import { getCurrentUser } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { applicationId, question } = body;

    if (!applicationId || !question) {
      return NextResponse.json({ success: false, error: 'applicationId and question are required' }, { status: 400 });
    }

    const answerResult = await generateApplicationAnswer({
      applicationId,
      question,
      userId: user.id,
    });

    return NextResponse.json({
      success: true,
      answer: answerResult,
    });
  } catch (error: any) {
    console.error('Error generating application answer:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
