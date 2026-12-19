import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');

    const where: any = { userId: user.id };
    if (status && status !== 'ALL') {
      where.status = status;
    }

    const emails = await prisma.coldEmail.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        job: true,
      },
    });

    return NextResponse.json({
      success: true,
      emails,
    });
  } catch (error: any) {
    console.error('Error fetching cold emails:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
