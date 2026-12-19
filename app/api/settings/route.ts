import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const settings = await prisma.automationSetting.findUnique({
      where: { id: 'candidate-settings' },
    });

    return NextResponse.json({
      success: true,
      settings: settings || {
        autoJobAnalysis: true,
        autoMatching: true,
        autoApply: false,
        autoColdEmail: false,
        requireApproval: true,
        minMatchScoreToApply: 75,
      },
    });
  } catch (error: any) {
    console.error('Error fetching settings:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();

    const updated = await prisma.automationSetting.upsert({
      where: { id: 'candidate-settings' },
      update: body,
      create: {
        id: 'candidate-settings',
        ...body,
      },
    });

    return NextResponse.json({
      success: true,
      settings: updated,
    });
  } catch (error: any) {
    console.error('Error updating settings:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
