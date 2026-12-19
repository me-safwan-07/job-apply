import { NextRequest, NextResponse } from 'next/server';
import { loginUser, logoutUser } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json({ success: false, error: 'Email and password are required' }, { status: 400 });
    }

    const result = await loginUser(email, password);
    return NextResponse.json({ success: true, user: result.user });
  } catch (error: any) {
    console.error('Error during login:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE() {
  await logoutUser();
  return NextResponse.json({ success: true });
}
