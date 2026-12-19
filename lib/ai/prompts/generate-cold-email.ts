import { z } from 'zod';

export const ColdEmailSchema = z.object({
  subject: z.string(),
  salutation: z.string(),
  body: z.string(),
  callToAction: z.string(),
  estimatedReadTimeSeconds: z.number(),
  personalizationFactors: z.array(z.string()),
});

export type ColdEmailResult = z.infer<typeof ColdEmailSchema>;

export function buildGenerateColdEmailPrompt(
  recruiter: {
    name?: string | null;
    title?: string | null;
    companyName: string;
  },
  job: {
    title: string;
    descriptionText: string;
  },
  candidate: {
    fullName: string;
    currentRole: string;
    skills: string[];
    projects: any;
    portfolioUrl?: string | null;
    githubUrl?: string | null;
    linkedinUrl?: string | null;
  }
) {
  const greeting = recruiter.name ? `Hi ${recruiter.name.split(' ')[0]}` : 'Hello Hiring Team';

  return `Generate a high-converting, concise Cold Email to a recruiter or hiring manager.
DO NOT use a canned template. Dynamically craft the message based on the specific company culture and tech stack.

RECIPIENT:
- Name: ${recruiter.name || 'Hiring Team'}
- Title: ${recruiter.title || 'Recruiter'}
- Company: ${recruiter.companyName}

ROLE APPLIED FOR:
- ${job.title}
- Key context from description: ${job.descriptionText.slice(0, 1500)}

CANDIDATE:
- Name: ${candidate.fullName} (${candidate.currentRole})
- Core Skills: ${candidate.skills.slice(0, 8).join(', ')}
- Projects: ${JSON.stringify(candidate.projects)}
- Links: Portfolio: ${candidate.portfolioUrl || 'Available upon request'}, GitHub: ${candidate.githubUrl || 'Available upon request'}, LinkedIn: ${candidate.linkedinUrl || 'Available upon request'}

REQUIREMENTS:
- Subject line must be punchy, curiosity-inducing, and under 50 characters (e.g. "Full-Stack Engineer for Okta Workflows - Muhammed").
- Body must be under 150 words.
- Highlight 1 concrete achievement or project that directly aligns with this role.
- Low-friction Call To Action (e.g. "Would you be open to a 10-minute chat this Thursday?").
- Return strictly validated JSON.`;
}
