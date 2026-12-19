import { z } from 'zod';

export const CoverLetterSchema = z.object({
  subject: z.string(),
  salutation: z.string(),
  body: z.string(),
  signOff: z.string(),
  keyHighlightsUsed: z.array(z.string()),
});

export type CoverLetterResult = z.infer<typeof CoverLetterSchema>;

export function buildGenerateCoverLetterPrompt(
  job: {
    title: string;
    companyName: string;
    descriptionText: string;
    location: string;
  },
  candidate: {
    fullName: string;
    currentRole: string;
    skills: string[];
    workExperience: any;
    projects: any;
  }
) {
  return `Write a concise, compelling, and tailored Cover Letter for ${candidate.fullName} applying for ${job.title} at ${job.companyName}.

CRITICAL REQUIREMENTS:
- Keep the length to 3-4 tight paragraphs (maximum 250 words).
- Draw specifically from the candidate's real projects (e.g. Playform, Projextly) and verified skills (Next.js, TypeScript, PostgreSQL, Prisma, etc.).
- NEVER exaggerate or invent unverified experience.
- Tone: Professional, confident, outcome-driven, humble.

CANDIDATE DETAILS:
${JSON.stringify(candidate)}

JOB DETAILS:
${job.companyName} - ${job.title} (${job.location})
${job.descriptionText.slice(0, 3000)}

Return structured JSON conforming to CoverLetterSchema.`;
}
