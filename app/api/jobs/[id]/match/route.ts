import { NextRequest, NextResponse } from 'next/server';
import { matchJobForUser } from '@/lib/ai/job-matching';
import { getCurrentUser } from '@/lib/auth';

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

    const body = await req.json().catch(() => ({}));
    const forceRefresh = !!body.forceRefresh;

    const match = await matchJobForUser(id, user.id, forceRefresh);

    return NextResponse.json({
      success: true,
      match,
    });
  } catch (error: any) {
    console.error('Error calculating job match:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
