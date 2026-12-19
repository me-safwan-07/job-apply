import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();

    const imports = await prisma.jobImport.findMany({
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    return NextResponse.json({
      success: true,
      imports,
    });
  } catch (error: any) {
    console.error('Error fetching imports history:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
