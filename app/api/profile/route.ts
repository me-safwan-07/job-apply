import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const candidate = await getCurrentUser();

    return NextResponse.json({
      success: true,
      profile: candidate.profile,
      user: {
        id: candidate.id,
        name: candidate.name,
        email: candidate.email,
        role: candidate.role,
      },
    });
  } catch (error: any) {
    console.error('Error fetching profile:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const candidate = await getCurrentUser();
    const body = await req.json();

    const updatedProfile = {
      ...candidate.profile,
      ...body,
    };

    return NextResponse.json({
      success: true,
      profile: updatedProfile,
    });
  } catch (error: any) {
    console.error('Error updating profile:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
