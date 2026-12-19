import { z } from 'zod';

export const ResumeExtractedSchema = z.object({
  fullName: z.string(),
  email: z.string(),
  phone: z.string().nullable(),
  location: z.string().nullable(),
  summary: z.string().nullable(),
  skills: z.array(z.string()),
  workExperience: z.array(
    z.object({
      company: z.string(),
      role: z.string(),
      duration: z.string(),
      highlights: z.array(z.string()),
    })
  ),
  education: z.array(
    z.object({
      institution: z.string(),
      degree: z.string(),
      duration: z.string(),
    })
  ),
  projects: z.array(
    z.object({
      name: z.string(),
      techStack: z.string(),
      highlights: z.array(z.string()),
    })
  ),
  certifications: z.array(z.string()),
});

export type ResumeExtractedResult = z.infer<typeof ResumeExtractedSchema>;

export function buildExtractResumePrompt(rawText: string) {
  return `Extract structured candidate profile information from the following resume text:

RESUME TEXT:
${rawText.slice(0, 10000)}

Return a strict JSON object conforming to ResumeExtractedSchema.`;
}
