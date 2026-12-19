import { prisma } from '@/lib/prisma';
import { geminiService } from './gemini';
import { buildAnalyzeJobPrompt, JobAnalysisSchema, JobAnalysisResult } from './prompts/analyze-job';

export async function analyzeJob(jobId: string, userId?: string, forceRefresh = false): Promise<JobAnalysisResult> {
  // 1. Check database cache
  if (!forceRefresh) {
    const existing = await prisma.jobAnalysis.findUnique({
      where: { jobId },
    });
    if (existing) {
      return {
        requiredSkills: existing.requiredSkills as string[],
        preferredSkills: existing.preferredSkills as string[],
        experienceRequired: existing.experienceRequired,
        educationRequired: existing.educationRequired,
        workMode: existing.workMode,
        seniority: existing.seniority,
        responsibilities: existing.responsibilities as string[],
        qualifications: existing.qualifications as string[],
        importantRequirements: existing.importantRequirements as string[],
        concerns: existing.concerns as string[],
      };
    }
  }

  // 2. Fetch the job details
  const job = await prisma.job.findUnique({
    where: { id: jobId },
  });

  if (!job) {
    throw new Error(`Job with id ${jobId} not found`);
  }

  const prompt = buildAnalyzeJobPrompt({
    title: job.title,
    companyName: job.companyName,
    location: job.location,
    descriptionText: job.descriptionText,
    employmentType: job.employmentType,
    seniorityLevel: job.seniorityLevel,
  });

  // Heuristic rule-based fallback
  const fallbackGenerator = (): JobAnalysisResult => {
    const desc = job.descriptionText.toLowerCase();

    // Skill extraction dictionary
    const skillKeywords = [
      'react', 'next.js', 'typescript', 'javascript', 'node.js', 'python', 'java', 'spring boot',
      'c#', '.net', 'angular', 'vue', 'postgresql', 'mysql', 'mongodb', 'redis', 'docker',
      'kubernetes', 'aws', 'azure', 'gcp', 'graphql', 'rest api', 'ci/cd', 'playwright', 'jest',
      'tailwind', 'shopify', 'liquid', 'sap abap', 'fiori'
    ];

    const foundSkills = skillKeywords.filter((s) => desc.includes(s));
    const requiredSkills = foundSkills.slice(0, 7).map((s) => s.charAt(0).toUpperCase() + s.slice(1));
    const preferredSkills = foundSkills.slice(7, 12).map((s) => s.charAt(0).toUpperCase() + s.slice(1));

    let workMode = 'Onsite';
    if (desc.includes('hybrid') || job.descriptionText.includes('Hybrid')) workMode = 'Hybrid';
    else if (desc.includes('remote') || desc.includes('work from home')) workMode = 'Remote';

    let exp = '3+ years';
    const expMatch = job.descriptionText.match(/(\d+[\s\-\+]+\d*)\s*(?:years|yrs)/i);
    if (expMatch) exp = expMatch[0].trim();

    const concerns: string[] = [];
    if (desc.includes('90 days') || desc.includes('notice period')) {
      concerns.push('Mandatory notice period constraints specified');
    }
    if (desc.includes('in-person onboarding') || desc.includes('travel during first week')) {
      concerns.push('Mandatory in-person onboarding required at office location');
    }
    if (desc.includes('citizen of india') || desc.includes('visa sponsorship not available')) {
      concerns.push('Specific work authorization / citizenship criteria mentioned');
    }

    return {
      requiredSkills: requiredSkills.length > 0 ? requiredSkills : ['Full Stack Development', 'REST APIs'],
      preferredSkills,
      experienceRequired: exp,
      educationRequired: desc.includes('bachelor') || desc.includes('b.e') ? "Bachelor's Degree in Computer Science or related field" : null,
      workMode,
      seniority: job.seniorityLevel && job.seniorityLevel !== 'Not Applicable' ? job.seniorityLevel : 'Mid-Senior',
      responsibilities: [
        `Architect and build performant software solutions for ${job.title}`,
        'Collaborate with cross-functional product, UX, and engineering teams',
        'Maintain high code quality, automated test coverage, and documentation',
      ],
      qualifications: [
        `${exp} professional software engineering experience`,
        `Demonstrated proficiency in ${requiredSkills.slice(0, 3).join(', ') || 'modern web stacks'}`,
        'Strong problem-solving and clean system architecture abilities',
      ],
      importantRequirements: concerns.length > 0 ? concerns : ['Standard full-time employment hours'],
      concerns,
    };
  };

  const response = await geminiService.generateStructured({
    operation: 'job-analysis',
    prompt,
    schema: JobAnalysisSchema,
    userId,
    fallbackGenerator,
  });

  const analysis = response.data;

  // 3. Save to database cache
  await prisma.jobAnalysis.upsert({
    where: { jobId },
    update: {
      requiredSkills: analysis.requiredSkills,
      preferredSkills: analysis.preferredSkills,
      experienceRequired: analysis.experienceRequired,
      educationRequired: analysis.educationRequired,
      workMode: analysis.workMode,
      seniority: analysis.seniority,
      responsibilities: analysis.responsibilities,
      qualifications: analysis.qualifications,
      importantRequirements: analysis.importantRequirements,
      concerns: analysis.concerns,
    },
    create: {
      jobId,
      requiredSkills: analysis.requiredSkills,
      preferredSkills: analysis.preferredSkills,
      experienceRequired: analysis.experienceRequired,
      educationRequired: analysis.educationRequired,
      workMode: analysis.workMode,
      seniority: analysis.seniority,
      responsibilities: analysis.responsibilities,
      qualifications: analysis.qualifications,
      importantRequirements: analysis.importantRequirements,
      concerns: analysis.concerns,
    },
  });

  return analysis;
}
