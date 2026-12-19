import { NextRequest, NextResponse } from 'next/server';
import { analyzeJob } from '@/lib/ai/job-analysis';
import { getCurrentUser } from '@/lib/auth';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();
    const body = await req.json().catch(() => ({}));
    const forceRefresh = !!body.forceRefresh;

    const analysis = await analyzeJob(id, user?.id, forceRefresh);

    return NextResponse.json({
      success: true,
      analysis,
    });
  } catch (error: any) {
    console.error('Error analyzing job:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
