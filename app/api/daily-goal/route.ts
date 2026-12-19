import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: corsHeaders,
  });
}

export async function GET(req: NextRequest) {
  try {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const [
      appliedTodayApps,
      automaticToday,
      manualToday,
      totalUnappliedJobs,
      strongMatchedJobs,
    ] = await Promise.all([
      // Applications submitted today
      prisma.application.count({
        where: {
          status: { in: ['APPLIED', 'INTERVIEW', 'OFFER', 'READY'] },
          updatedAt: { gte: todayStart },
        },
      }),
      // Automatic submissions today
      prisma.application.count({
        where: {
          status: { in: ['APPLIED', 'INTERVIEW', 'OFFER', 'READY'] },
          applicationMethod: 'AUTOMATIC',
          updatedAt: { gte: todayStart },
        },
      }),
      // Manual submissions today
      prisma.application.count({
        where: {
          status: { in: ['APPLIED', 'INTERVIEW', 'OFFER', 'READY'] },
          applicationMethod: 'MANUAL',
          updatedAt: { gte: todayStart },
        },
      }),
      // Total unapplied jobs available in database
      prisma.job.count({
        where: {
          applications: {
            none: {
              status: { in: ['APPLIED', 'INTERVIEW', 'OFFER'] },
            },
          },
        },
      }),
      // Strong match unapplied jobs
      prisma.job.count({
        where: {
          matches: {
            some: {
              matchScore: { gte: 70 },
            },
          },
          applications: {
            none: {
              status: { in: ['APPLIED', 'INTERVIEW', 'OFFER'] },
            },
          },
        },
      }),
    ]);

    const dailyTarget = 100;
    const appliedToday = appliedTodayApps;
    const remainingToday = Math.max(0, dailyTarget - appliedToday);
    const progressPercent = Math.min(100, Math.round((appliedToday / dailyTarget) * 100));

    return NextResponse.json(
      {
        success: true,
        dailyTarget,
        appliedToday,
        automaticToday,
        manualToday,
        remainingToday,
        progressPercent,
        totalUnappliedJobs,
        strongMatchedJobs,
        isGoalAchieved: appliedToday >= dailyTarget,
      },
      { headers: corsHeaders }
    );
  } catch (error: any) {
    console.error('Error fetching daily goal:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500, headers: corsHeaders }
    );
  }
}
