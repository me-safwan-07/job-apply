import { prisma } from '@/lib/prisma';
import { geminiService } from './gemini';
import { buildGenerateCoverLetterPrompt, CoverLetterSchema, CoverLetterResult } from './prompts/generate-cover-letter';
import { getCandidateConfig } from '@/lib/candidate';

export async function generateCoverLetter(params: {
  userId?: string;
  jobId: string;
}): Promise<CoverLetterResult> {
  const { jobId, userId = 'candidate-master' } = params;

  const { profile } = getCandidateConfig();

  const job = await prisma.job.findUnique({
    where: { id: jobId },
  });

  if (!job) {
    throw new Error(`Job ${jobId} not found`);
  }

  const candidate = {
    fullName: profile.fullName,
    currentRole: profile.currentRole || 'Full Stack Developer',
    skills: profile.skills || [],
    workExperience: profile.workExperience,
    projects: profile.projects,
  };

  const prompt = buildGenerateCoverLetterPrompt(
    {
      title: job.title,
      companyName: job.companyName,
      descriptionText: job.descriptionText,
      location: job.location,
    },
    candidate
  );

  const fallbackGenerator = (): CoverLetterResult => {
    return {
      subject: `Application for ${job.title} - ${candidate.fullName}`,
      salutation: `Dear Hiring Team at ${job.companyName},`,
      body: `I am writing to express my enthusiastic interest in the ${job.title} role at ${job.companyName}.\n\nAs a Full Stack Developer with practical experience engineering scalable web applications using Next.js, TypeScript, React, Node.js, and PostgreSQL, I specialize in shipping end-to-end features with high performance and clean architecture. In my recent work building Playform and Projextly, I developed real-time tournament workflows, payment integration with Razorpay, and automated CI/CD deployments on Vercel and AWS.\n\nI am particularly drawn to ${job.companyName}'s commitment to technology excellence and solving complex engineering challenges. I am confident that my technical agility and hands-on full-stack skills will allow me to make an immediate impact on your team.\n\nThank you for considering my application. I look forward to discussing how my experience can contribute to your goals.`,
      signOff: `Sincerely,\n${candidate.fullName}`,
      keyHighlightsUsed: ['Next.js & TypeScript', 'PostgreSQL & Prisma', 'Playform Platform', 'Razorpay Integration'],
    };
  };

  const response = await geminiService.generateStructured({
    operation: 'cover-letter',
    prompt,
    schema: CoverLetterSchema,
    userId,
    fallbackGenerator,
  });

  return response.data;
}
