import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    const userId = user?.id;

    const [
      totalJobs,
      totalApplications,
      interviewsCount,
      offersCount,
      rejectedCount,
      coldEmailsCount,
      sentEmailsCount,
      recentApplications,
      applicationsByStatus,
      recentJobs,
    ] = await Promise.all([
      prisma.job.count(),
      userId ? prisma.application.count({ where: { userId } }) : 0,
      userId ? prisma.application.count({ where: { userId, status: 'INTERVIEW' } }) : 0,
      userId ? prisma.application.count({ where: { userId, status: 'OFFER' } }) : 0,
      userId ? prisma.application.count({ where: { userId, status: 'REJECTED' } }) : 0,
      userId ? prisma.coldEmail.count({ where: { userId } }) : 0,
      userId ? prisma.coldEmail.count({ where: { userId, status: 'SENT' } }) : 0,
      userId
        ? prisma.application.findMany({
            where: { userId },
            take: 6,
            orderBy: { updatedAt: 'desc' },
            include: {
              job: true,
            },
          })
        : [],
      userId
        ? prisma.application.groupBy({
            by: ['status'],
            where: { userId },
            _count: { status: true },
          })
        : [],
      prisma.job.findMany({
        take: 5,
        orderBy: { postedAt: 'desc' },
      }),
    ]);

    // Calculate match metrics
    const matchesCount = userId
      ? await prisma.jobMatch.count({
          where: { userId, matchScore: { gte: 70 } },
        })
      : 0;

    return NextResponse.json({
      success: true,
      stats: {
        totalJobs,
        matchedJobs: matchesCount,
        applications: totalApplications,
        interviews: interviewsCount,
        offers: offersCount,
        rejected: rejectedCount,
        coldEmails: coldEmailsCount,
        sentEmails: sentEmailsCount,
        responseRate: totalApplications > 0 ? Math.round(((interviewsCount + offersCount) / totalApplications) * 100) : 0,
      },
      applicationsByStatus,
      recentApplications,
      recentJobs,
    });
  } catch (error: any) {
    console.error('Error loading dashboard metrics:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
