import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    // 1. Delete dependent models first
    await prisma.coldEmail.deleteMany({});
    await prisma.applicationAnswer.deleteMany({});
    await prisma.applicationEvent.deleteMany({});
    await prisma.application.deleteMany({});
    await prisma.jobMatch.deleteMany({});
    await prisma.jobAnalysis.deleteMany({});
    
    // 2. Delete jobs and imports
    const deletedJobs = await prisma.job.deleteMany({});
    const deletedImports = await prisma.jobImport.deleteMany({});
    
    // 3. Clear background tasks & logs
    await prisma.backgroundTask.deleteMany({});
    await prisma.auditLog.deleteMany({});

    return NextResponse.json({
      success: true,
      message: `Database completely cleared. Removed ${deletedJobs.count} jobs and ${deletedImports.count} import history records. Ready for your fresh Apify jobs!`,
      cleared: {
        jobs: deletedJobs.count,
        imports: deletedImports.count,
      },
    });
  } catch (error: any) {
    console.error('Error clearing database:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  // Allow GET for easy browser/direct trigger
  return POST(req);
}
