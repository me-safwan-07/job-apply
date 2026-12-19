import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    const userId = user?.id;

    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';
    const company = searchParams.get('company') || '';
    const seniority = searchParams.get('seniority') || '';
    const workMode = searchParams.get('workMode') || '';
    const minMatch = searchParams.get('minMatch') ? parseInt(searchParams.get('minMatch')!, 10) : undefined;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const skip = (page - 1) * limit;

    const where: any = {};

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { companyName: { contains: search, mode: 'insensitive' } },
        { descriptionText: { contains: search, mode: 'insensitive' } },
        { location: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (company) {
      where.companyName = { equals: company, mode: 'insensitive' };
    }

    if (seniority) {
      where.seniorityLevel = { equals: seniority, mode: 'insensitive' };
    }

    const [total, jobs] = await Promise.all([
      prisma.job.count({ where }),
      prisma.job.findMany({
        where,
        skip,
        take: limit,
        orderBy: { postedAt: 'desc' },
        include: {
          analyses: true,
          matches: userId ? { where: { userId } } : false,
          applications: userId ? { where: { userId } } : false,
        },
      }),
    ]);

    // Format jobs with calculated match & application status
    const formattedJobs = jobs.map((job) => {
      const match = job.matches && job.matches.length > 0 ? job.matches[0] : null;
      const application = job.applications && job.applications.length > 0 ? job.applications[0] : null;
      const analysis = job.analyses && job.analyses.length > 0 ? job.analyses[0] : null;

      return {
        id: job.id,
        title: job.title,
        companyName: job.companyName,
        companyLogo: job.companyLogo,
        location: job.location,
        postedAt: job.postedAt,
        employmentType: job.employmentType,
        seniorityLevel: job.seniorityLevel,
        salary: job.salary,
        applyUrl: job.applyUrl,
        link: job.link,
        hasPoster: !!job.jobPosterName,
        jobPosterName: job.jobPosterName,
        jobPosterTitle: job.jobPosterTitle,
        jobPosterPhoto: job.jobPosterPhoto,
        matchScore: match?.matchScore ?? null,
        matchRecommendation: match?.recommendation ?? null,
        matchingSkills: match ? (match.matchingSkills as string[]) : [],
        missingSkills: match ? (match.missingSkills as string[]) : [],
        hasAnalysis: !!analysis,
        applicationStatus: application?.status ?? null,
        applicationId: application?.id ?? null,
        descriptionSnippet: job.descriptionText
          ? job.descriptionText.replace(/\s+/g, ' ').trim().slice(0, 200)
          : '',
      };
    });

    return NextResponse.json({
      success: true,
      jobs: formattedJobs,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    console.error('Error fetching jobs:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
