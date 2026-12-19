import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { normalizeApifyJob } from '@/lib/apify-normalizer';
import { matchJobForUser } from '@/lib/ai/job-matching';

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    const userId = user?.id || 'candidate-master';
    const body = await req.json();

    let jobsArray: any[] = [];
    let filename = 'uploaded_jobs.json';

    if (Array.isArray(body)) {
      jobsArray = body;
    } else if (body.jobs && Array.isArray(body.jobs)) {
      jobsArray = body.jobs;
      if (body.filename) filename = body.filename;
    } else {
      return NextResponse.json(
        { success: false, error: 'Invalid JSON: Expected an array of job objects or an object with a "jobs" array.' },
        { status: 400 }
      );
    }

    if (jobsArray.length === 0) {
      return NextResponse.json({ success: false, error: 'Uploaded JSON is empty.' }, { status: 400 });
    }

    // Normalize all jobs
    const normalized = jobsArray.map((item, idx) => normalizeApifyJob(item, idx));

    // Inspect duplicate IDs against database
    const jobIds = normalized.map((j) => j.id);
    const existingJobs = await prisma.job.findMany({
      where: { id: { in: jobIds } },
      select: { id: true },
    });
    const existingIdSet = new Set(existingJobs.map((j) => j.id));

    let importedCount = 0;
    let duplicateCount = 0;
    const newlyAddedIds: string[] = [];

    for (const jobData of normalized) {
      if (existingIdSet.has(jobData.id)) {
        duplicateCount++;
        continue;
      }

      try {
        await prisma.job.create({
          data: {
            id: jobData.id,
            trackingId: jobData.trackingId,
            refId: jobData.refId,
            link: jobData.link,
            title: jobData.title,
            companyName: jobData.companyName,
            companyLinkedinUrl: jobData.companyLinkedinUrl,
            companyLogo: jobData.companyLogo,
            location: jobData.location,
            postedAt: jobData.postedAt,
            benefits: jobData.benefits,
            descriptionHtml: jobData.descriptionHtml,
            descriptionText: jobData.descriptionText,
            applicantsCount: jobData.applicantsCount,
            applyUrl: jobData.applyUrl,
            salary: jobData.salary,
            seniorityLevel: jobData.seniorityLevel,
            employmentType: jobData.employmentType,
            jobFunction: jobData.jobFunction,
            industries: jobData.industries,
            inputUrl: jobData.inputUrl,
            companyAddress: jobData.companyAddress,
            companyWebsite: jobData.companyWebsite,
            companySlogan: jobData.companySlogan,
            companyDescription: jobData.companyDescription,
            companyEmployeesCount: jobData.companyEmployeesCount,
            jobPosterName: jobData.jobPosterName,
            jobPosterTitle: jobData.jobPosterTitle,
            jobPosterPhoto: jobData.jobPosterPhoto,
            jobPosterProfileUrl: jobData.jobPosterProfileUrl,
            rawData: jobData.rawData,
          },
        });
        importedCount++;
        newlyAddedIds.push(jobData.id);
      } catch (err: any) {
        console.error(`Failed to insert job ${jobData.id}:`, err?.message || err);
      }
    }

    // Auto-score newly imported jobs for Safwan
    let strongMatches = 0;
    for (const jId of newlyAddedIds.slice(0, 100)) {
      try {
        const match = await matchJobForUser(jId, userId, false);
        if (match.matchScore >= 75) strongMatches++;
      } catch (_) {}
    }

    // Record import history
    await prisma.jobImport.create({
      data: {
        userId,
        filename,
        totalJobs: jobsArray.length,
        importedJobs: importedCount,
        duplicateJobs: duplicateCount,
        status: 'COMPLETED',
      },
    });

    return NextResponse.json({
      success: true,
      summary: {
        totalFound: jobsArray.length,
        newJobs: importedCount,
        duplicates: duplicateCount,
        strongMatches,
      },
      message: `Imported ${importedCount} new jobs (${duplicateCount} duplicates skipped).`,
    });
  } catch (error: any) {
    console.error('Error importing jobs:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

