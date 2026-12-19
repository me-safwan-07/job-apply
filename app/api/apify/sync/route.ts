import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { normalizeApifyJob } from '@/lib/apify-normalizer';
import { matchJobForUser } from '@/lib/ai/job-matching';

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    const userId = user?.id || 'candidate-master';
    const body = await req.json();

    const {
      datasetId,
      datasetUrl,
      apiToken,
      jobs: directJobs,
      autoScore = true,
      filename = 'apify-daily-sync.json',
    } = body;

    let rawItems: any[] = [];

    // Case 1: Fetch directly from Apify via datasetId or URL
    const targetSource = datasetId || datasetUrl;
    if (targetSource) {
      let resolvedId = String(targetSource).trim();

      // If full URL provided, extract dataset ID or use clean endpoint
      let fetchUrl = '';
      if (resolvedId.startsWith('http://') || resolvedId.startsWith('https://')) {
        const match = resolvedId.match(/datasets\/([a-zA-Z0-9_-]+)/);
        if (match && match[1]) {
          resolvedId = match[1];
          fetchUrl = `https://api.apify.com/v2/datasets/${resolvedId}/items?clean=true&format=json`;
        } else {
          fetchUrl = resolvedId;
        }
      } else {
        fetchUrl = `https://api.apify.com/v2/datasets/${resolvedId}/items?clean=true&format=json`;
      }

      const headers: Record<string, string> = {
        'Accept': 'application/json',
      };
      if (apiToken) {
        headers['Authorization'] = `Bearer ${apiToken.trim()}`;
      }

      const apifyRes = await fetch(fetchUrl, { headers });
      if (!apifyRes.ok) {
        const errorText = await apifyRes.text();
        return NextResponse.json(
          {
            success: false,
            error: `Failed to fetch from Apify (${apifyRes.status}): ${errorText.slice(0, 200)}`,
          },
          { status: apifyRes.status }
        );
      }

      rawItems = await apifyRes.json();
    } else if (Array.isArray(directJobs)) {
      rawItems = directJobs;
    } else {
      return NextResponse.json(
        { success: false, error: 'Please provide either an Apify Dataset ID/URL or an array of jobs.' },
        { status: 400 }
      );
    }

    if (!Array.isArray(rawItems) || rawItems.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No job items found in Apify response.' },
        { status: 400 }
      );
    }

    // Normalize all jobs
    const normalized = rawItems.map((item, idx) => normalizeApifyJob(item, idx));

    // Check duplicates against DB
    const incomingIds = normalized.map((j) => j.id);
    const existingInDb = await prisma.job.findMany({
      where: { id: { in: incomingIds } },
      select: { id: true },
    });
    const existingSet = new Set(existingInDb.map((e) => e.id));

    let importedCount = 0;
    let duplicateCount = 0;
    const newlyAddedJobIds: string[] = [];

    for (const jobData of normalized) {
      if (existingSet.has(jobData.id)) {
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
        newlyAddedJobIds.push(jobData.id);
      } catch (err: any) {
        console.error(`Failed to insert job ${jobData.id}:`, err?.message || err);
      }
    }

    // Auto-score newly added jobs immediately so they show ready on Safwan's feed!
    let strongMatchCount = 0;
    if (autoScore && newlyAddedJobIds.length > 0) {
      // Process first batch of newly added jobs synchronously so feed updates immediately
      const toScoreNow = newlyAddedJobIds.slice(0, 100);
      for (const jId of toScoreNow) {
        try {
          const match = await matchJobForUser(jId, userId, false);
          if (match.recommendation === 'STRONG_MATCH' || match.matchScore >= 75) {
            strongMatchCount++;
          }
        } catch (e) {
          // ignore individual scoring errors
        }
      }
    }

    // Record import history
    await prisma.jobImport.create({
      data: {
        userId,
        filename: filename || `apify_${new Date().toISOString().slice(0, 10)}.json`,
        totalJobs: rawItems.length,
        importedJobs: importedCount,
        duplicateJobs: duplicateCount,
        status: 'COMPLETED',
      },
    });

    return NextResponse.json({
      success: true,
      summary: {
        totalReceived: rawItems.length,
        imported: importedCount,
        duplicates: duplicateCount,
        strongMatches: strongMatchCount,
      },
      message: `Successfully processed ${rawItems.length} Apify jobs: ${importedCount} imported, ${duplicateCount} duplicates skipped.`,
    });
  } catch (error: any) {
    console.error('Error in Apify sync route:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
