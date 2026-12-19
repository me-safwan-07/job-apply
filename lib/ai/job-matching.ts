import { prisma } from '@/lib/prisma';
import { geminiService } from './gemini';
import { buildMatchJobPrompt, JobMatchSchema, JobMatchResult, MatchRecommendationEnum } from './prompts/match-job';
import { analyzeJob } from './job-analysis';
import { getCandidateConfig } from '@/lib/candidate';

export async function matchJobForUser(jobId: string, userId = 'candidate-master', forceRefresh = false): Promise<JobMatchResult> {
  // 1. Check existing match in database
  if (!forceRefresh) {
    const existing = await prisma.jobMatch.findUnique({
      where: {
        jobId,
      },
    });
    if (existing) {
      return {
        matchScore: existing.matchScore,
        skillMatch: existing.skillMatch,
        experienceMatch: existing.experienceMatch,
        locationMatch: existing.locationMatch,
        educationMatch: existing.educationMatch,
        roleMatch: existing.roleMatch,
        overallMatch: existing.overallMatch,
        matchingSkills: existing.matchingSkills as string[],
        missingSkills: existing.missingSkills as string[],
        concerns: existing.concerns as string[],
        recommendation: existing.recommendation as any,
        strategyNotes: existing.strategyNotes || '',
      };
    }
  }

  // 2. Fetch candidate profile from .env and job from DB
  const { profile } = getCandidateConfig();

  const job = await prisma.job.findUnique({
    where: { id: jobId },
  });

  if (!job) {
    throw new Error(`Job ${jobId} not found`);
  }

  // Ensure analysis exists
  const analysis = await analyzeJob(jobId, userId, false);

  const candidateData = {
    fullName: profile.fullName,
    currentRole: profile.currentRole || 'Software Engineer',
    yearsOfExperience: profile.yearsOfExperience,
    location: profile.location || 'Bengaluru, Karnataka, India',
    skills: profile.skills || [],
    education: profile.education,
    workExperience: profile.workExperience,
    projects: profile.projects,
    preferredLocations: ['Bengaluru', 'Remote'],
  };

  const prompt = buildMatchJobPrompt(
    {
      title: job.title,
      companyName: job.companyName,
      location: job.location,
      descriptionText: job.descriptionText,
    },
    candidateData
  );

  // Deterministic scoring fallback based on candidate skills vs job required skills
  const fallbackGenerator = (): JobMatchResult => {
    const candidateSkillsLower = new Set(candidateData.skills.map((s) => s.toLowerCase()));
    const matchingSkills: string[] = [];
    const missingSkills: string[] = [];

    const jobSkills = [...analysis.requiredSkills, ...analysis.preferredSkills];
    for (const reqSkill of jobSkills) {
      const lower = reqSkill.toLowerCase();
      let matched = false;
      for (const cs of candidateSkillsLower) {
        if (cs.includes(lower) || lower.includes(cs)) {
          matched = true;
          break;
        }
      }
      if (matched) {
        matchingSkills.push(reqSkill);
      } else {
        missingSkills.push(reqSkill);
      }
    }

    const skillScore = jobSkills.length > 0
      ? Math.round((matchingSkills.length / jobSkills.length) * 100)
      : 70;

    // Experience calculation
    let expScore = 70;
    const reqExpStr = analysis.experienceRequired || '';
    const matchYears = reqExpStr.match(/(\d+)/);
    const reqYears = matchYears ? parseInt(matchYears[1], 10) : 3;

    if (candidateData.yearsOfExperience >= reqYears) {
      expScore = 95;
    } else {
      const ratio = candidateData.yearsOfExperience / reqYears;
      expScore = Math.max(35, Math.round(ratio * 85));
    }

    // Location calculation: both in Bengaluru?
    const isLocationMatch =
      job.location.toLowerCase().includes('bengaluru') ||
      job.location.toLowerCase().includes('bangalore') ||
      analysis.workMode?.toLowerCase() === 'remote';
    const locationScore = isLocationMatch ? 95 : 65;

    // Role match: Full Stack, Frontend, Backend
    const jobTitleLower = job.title.toLowerCase();
    const isRoleMatch =
      jobTitleLower.includes('full stack') ||
      jobTitleLower.includes('fullstack') ||
      jobTitleLower.includes('frontend') ||
      jobTitleLower.includes('react') ||
      jobTitleLower.includes('next.js') ||
      jobTitleLower.includes('developer') ||
      jobTitleLower.includes('engineer');
    const roleScore = isRoleMatch ? 90 : 60;

    const educationScore = 85;

    // Weighted Overall
    const overall = Math.round(
      skillScore * 0.4 +
      expScore * 0.25 +
      locationScore * 0.15 +
      roleScore * 0.15 +
      educationScore * 0.05
    );

    let recommendation: 'STRONG_MATCH' | 'POSSIBLE_MATCH' | 'WEAK_MATCH' | 'NOT_ELIGIBLE' | 'NEEDS_REVIEW' = 'NEEDS_REVIEW';
    if (overall >= 78) recommendation = 'STRONG_MATCH';
    else if (overall >= 65) recommendation = 'POSSIBLE_MATCH';
    else if (overall >= 45) recommendation = 'WEAK_MATCH';
    else recommendation = 'NOT_ELIGIBLE';

    const concerns: string[] = [];
    if (candidateData.yearsOfExperience < reqYears) {
      concerns.push(`Job seeks ${reqExpStr}; candidate has ${candidateData.yearsOfExperience} years.`);
    }
    if (missingSkills.length > 0) {
      concerns.push(`Gaps in required stack: ${missingSkills.slice(0, 3).join(', ')}.`);
    }

    let strategyNotes = `Highlight proven production accomplishments with ${matchingSkills.slice(0, 3).join(', ') || 'Next.js & PostgreSQL'}. Address ${missingSkills.slice(0, 2).join(' and ') || 'specialized tools'} through related architecture experience.`;
    if (recommendation === 'STRONG_MATCH') {
      strategyNotes = 'Strong technical alignment with verified Next.js/React and backend ecosystem. Direct apply or targeted outreach recommended.';
    }

    return {
      matchScore: overall,
      skillMatch: skillScore,
      experienceMatch: expScore,
      locationMatch: locationScore,
      educationMatch: educationScore,
      roleMatch: roleScore,
      overallMatch: overall,
      matchingSkills,
      missingSkills,
      concerns,
      recommendation,
      strategyNotes,
    };
  };

  const response = await geminiService.generateStructured({
    operation: 'job-matching',
    prompt,
    schema: JobMatchSchema,
    userId,
    fallbackGenerator,
  });

  const matchData = response.data;

  // 3. Save to database
  await prisma.jobMatch.upsert({
    where: {
      jobId,
    },
    update: {
      matchScore: matchData.matchScore,
      skillMatch: matchData.skillMatch,
      experienceMatch: matchData.experienceMatch,
      locationMatch: matchData.locationMatch,
      educationMatch: matchData.educationMatch,
      roleMatch: matchData.roleMatch,
      overallMatch: matchData.overallMatch,
      matchingSkills: matchData.matchingSkills,
      missingSkills: matchData.missingSkills,
      concerns: matchData.concerns,
      recommendation: matchData.recommendation,
      strategyNotes: matchData.strategyNotes,
    },
    create: {
      jobId,
      userId,
      matchScore: matchData.matchScore,
      skillMatch: matchData.skillMatch,
      experienceMatch: matchData.experienceMatch,
      locationMatch: matchData.locationMatch,
      educationMatch: matchData.educationMatch,
      roleMatch: matchData.roleMatch,
      overallMatch: matchData.overallMatch,
      matchingSkills: matchData.matchingSkills,
      missingSkills: matchData.missingSkills,
      concerns: matchData.concerns,
      recommendation: matchData.recommendation,
      strategyNotes: matchData.strategyNotes,
    },
  });

  return matchData;
}
