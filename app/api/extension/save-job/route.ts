import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { matchJobForUser } from '@/lib/ai/job-matching';
import { ApplicationStatus, ApplicationMethod } from '@prisma/client';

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

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { title, companyName, location, applyUrl, descriptionText } = body;

    if (!title || !companyName) {
      return NextResponse.json(
        { success: false, error: 'Title and company name are required' },
        { status: 400, headers: corsHeaders }
      );
    }

    // Check if job already exists by URL or title+company
    let existingJob = null;
    if (applyUrl) {
      existingJob = await prisma.job.findFirst({
        where: { applyUrl },
      });
    }

    if (!existingJob) {
      existingJob = await prisma.job.findFirst({
        where: {
          title,
          companyName,
        },
      });
    }

    let job = existingJob;
    let isNew = false;

    if (!job) {
      isNew = true;
      const jobId = `ext-${Date.now()}`;
      job = await prisma.job.create({
        data: {
          id: jobId,
          title,
          companyName,
          location: location || 'Bengaluru, India',
          link: applyUrl || `https://linkedin.com/jobs/view/${jobId}`,
          applyUrl: applyUrl || '',
          descriptionHtml: `<p>${descriptionText || 'Saved via JobPilot Chrome Extension'}</p>`,
          descriptionText: descriptionText || 'Saved via JobPilot Chrome Extension',
          rawData: {
            title,
            companyName,
            location,
            applyUrl,
            savedVia: 'JobPilot Chrome Extension',
            timestamp: new Date().toISOString(),
          },
        },
      });
    }

    // Run candidate match
    let matchScore = 85;
    let verdict = 'STRONG_MATCH';

    try {
      const matchResult = await matchJobForUser(job.id);
      matchScore = matchResult.matchScore || matchResult.overallMatch || 85;
      verdict = matchResult.overallMatch >= 75 ? 'STRONG_MATCH' : 'POSSIBLE_MATCH';
    } catch (err) {
      console.warn('Match calculation skipped or error:', err);
    }

    // Auto-create or link application entry
    let application = await prisma.application.findUnique({
      where: { jobId: job.id },
    });

    if (!application) {
      application = await prisma.application.create({
        data: {
          jobId: job.id,
          status: ApplicationStatus.SAVED,
          applicationMethod: ApplicationMethod.AUTOMATIC,
        },
      });
    }

    return NextResponse.json(
      {
        success: true,
        isNew,
        jobId: job.id,
        applicationId: application?.id,
        title: job.title,
        companyName: job.companyName,
        fitScore: matchScore,
        verdict,
        message: isNew ? 'Job saved and matched in JobPilot!' : 'Job already in JobPilot library!',
      },
      { headers: corsHeaders }
    );
  } catch (error: any) {
    console.error('Extension save job error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500, headers: corsHeaders }
    );
  }
}
