import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const resumes = await prisma.resume.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({
      success: true,
      resumes,
    });
  } catch (error: any) {
    console.error('Error fetching resumes:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { name, fileName, rawText, isDefault, targetRoleCategory } = body;

    if (isDefault) {
      // Unset previous default
      await prisma.resume.updateMany({
        where: { userId: user.id },
        data: { isDefault: false },
      });
    }

    const resume = await prisma.resume.create({
      data: {
        userId: user.id,
        name: name || fileName || 'New Resume',
        fileName: fileName || 'resume.pdf',
        fileSize: rawText ? Buffer.byteLength(rawText, 'utf-8') : 50000,
        mimeType: fileName?.endsWith('.docx') ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' : 'application/pdf',
        rawText: rawText || '',
        isDefault: isDefault ?? true,
        targetRoleCategory: targetRoleCategory || 'Full Stack Developer',
      },
    });

    return NextResponse.json({
      success: true,
      resume,
    });
  } catch (error: any) {
    console.error('Error uploading/saving resume:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
