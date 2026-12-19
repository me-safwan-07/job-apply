import { prisma } from '@/lib/prisma';
import { geminiService } from './gemini';
import { buildGenerateColdEmailPrompt, ColdEmailSchema, ColdEmailResult } from './prompts/generate-cold-email';
import { getCompanyEmailInfo, SuggestedCompanyEmail } from '@/lib/utils/company-email';
import { getCandidateConfig } from '@/lib/candidate';

export async function generateColdEmail(params: {
  userId: string;
  jobId: string;
  recipientEmail?: string | null;
  customNotes?: string;
}): Promise<{
  emailId: string;
  coldEmail: ColdEmailResult;
  recipientEmail: string | null;
  companyDomain?: string;
  suggestedEmails?: SuggestedCompanyEmail[];
}> {
  const { userId, jobId, recipientEmail, customNotes } = params;

  const { profile } = getCandidateConfig();

  const job = await prisma.job.findUnique({
    where: { id: jobId },
  });

  if (!job) {
    throw new Error(`Job ${jobId} not found`);
  }

  const recruiter = {
    name: job.jobPosterName,
    title: job.jobPosterTitle,
    companyName: job.companyName,
  };

  const candidate = {
    fullName: profile.fullName,
    currentRole: profile.currentRole || 'Full Stack Developer',
    skills: profile.skills || [],
    projects: profile.projects,
    portfolioUrl: profile.portfolioUrl,
    githubUrl: profile.githubUrl,
    linkedinUrl: profile.linkedinUrl,
  };

  const prompt = buildGenerateColdEmailPrompt(recruiter, {
    title: job.title,
    descriptionText: job.descriptionText,
  }, candidate);

  const fallbackGenerator = (): ColdEmailResult => {
    const greeting = recruiter.name ? `Hi ${recruiter.name.split(' ')[0]}` : 'Hello Hiring Team';
    const subject = `${job.title} Role at ${job.companyName} - Muhammed Safwan`;
    const body = `${greeting},\n\nI noticed the ${job.title} opening at ${job.companyName} and was excited by the work your team is doing.\n\nI am a Full Stack Developer specializing in Next.js, React, TypeScript, Node.js, and PostgreSQL. Recently, I architected and shipped platforms like Playform and Projextly with end-to-end payment integration and automated CI/CD.\n\nGiven my experience in high-velocity full-stack engineering and scalable web platforms, I'd love to learn if my background aligns with what you're seeking.\n\nWould you be open to a brief 10-minute introductory call sometime this week?\n\nPortfolio: ${candidate.portfolioUrl || 'https://www.muhammadsafwan.com'}\nGitHub: ${candidate.githubUrl || 'https://github.com/safwan'}\nLinkedIn: ${candidate.linkedinUrl || 'https://linkedin.com/in/muhammed-safwan'}\n\nBest regards,\n${candidate.fullName}\n+91 9620525547`;

    return {
      subject,
      salutation: greeting,
      body,
      callToAction: 'Would you be open to a brief 10-minute introductory call sometime this week?',
      estimatedReadTimeSeconds: 30,
      personalizationFactors: [
        `Company: ${job.companyName}`,
        `Role: ${job.title}`,
        recruiter.name ? `Recruiter: ${recruiter.name}` : 'General hiring team',
      ],
    };
  };

  const response = await geminiService.generateStructured({
    operation: 'cold-email',
    prompt,
    schema: ColdEmailSchema,
    userId,
    fallbackGenerator,
  });

  const coldEmail = response.data;

  // Determine truthful email address from company website domain: user provided > recruiter domain > hr@{domain}
  const emailInfo = getCompanyEmailInfo(job.companyWebsite, job.companyName);
  let finalEmail = recipientEmail || null;

  if (!finalEmail) {
    if (recruiter.name) {
      finalEmail = `${recruiter.name.toLowerCase().replace(/[^a-z]/g, '.')}@${emailInfo.domain}`;
    } else {
      finalEmail = emailInfo.primaryEmail; // e.g. hr@okta.com
    }
  }

  // Create ColdEmail record in database
  const created = await prisma.coldEmail.create({
    data: {
      userId,
      jobId,
      companyName: job.companyName,
      recipientName: recruiter.name || 'Hiring Team',
      recipientTitle: recruiter.title || 'Human Resources',
      recipientEmail: finalEmail,
      subject: coldEmail.subject,
      body: coldEmail.body,
      status: 'DRAFT',
    },
  });

  return {
    emailId: created.id,
    coldEmail,
    recipientEmail: finalEmail,
    companyDomain: emailInfo.domain,
    suggestedEmails: emailInfo.suggestedEmails,
  };
}
