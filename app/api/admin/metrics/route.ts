import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();

    // Check database latency
    const startDb = Date.now();
    await prisma.$queryRaw`SELECT 1`;
    const dbLatencyMs = Date.now() - startDb;

    // Fetch AI usages
    const [
      totalAiCalls,
      totalTokensAgg,
      recentAiUsage,
      failedApps,
      recentTasks,
      totalJobsCount,
      totalAppsCount,
    ] = await Promise.all([
      prisma.aIUsage.count(),
      prisma.aIUsage.aggregate({
        _sum: { totalTokens: true },
      }),
      prisma.aIUsage.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.application.findMany({
        where: { status: { in: ['APPLICATION_FAILED', 'MANUAL_REQUIRED'] } },
        take: 5,
        orderBy: { updatedAt: 'desc' },
        include: { job: true },
      }),
      prisma.backgroundTask.findMany({
        take: 8,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.job.count(),
      prisma.application.count(),
    ]);

    return NextResponse.json({
      success: true,
      health: {
        database: {
          status: 'HEALTHY',
          engine: 'PostgreSQL 17.6',
          latencyMs: dbLatencyMs,
          totalJobs: totalJobsCount,
          totalApplications: totalAppsCount,
        },
        ai: {
          status: process.env.GEMINI_API_KEY ? 'CONFIGURED' : 'LOCAL_HEURISTIC_FALLBACK',
          provider: 'Gemini 2.5 Flash / Hybrid',
          totalCalls: totalAiCalls,
          totalTokens: totalTokensAgg._sum.totalTokens || 0,
        },
        email: {
          provider: process.env.EMAIL_PROVIDER || 'smtp-sandbox',
          status: 'READY',
        },
        queue: {
          status: 'ACTIVE',
          engine: 'PostgreSQL-backed async queue',
        },
      },
      recentAiUsage,
      failedApps,
      recentTasks,
    });
  } catch (error: any) {
    console.error('Error fetching admin metrics:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
