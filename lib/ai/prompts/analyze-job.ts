import { z } from 'zod';

export const JobAnalysisSchema = z.object({
  requiredSkills: z.array(z.string()).describe('Mandatory programming languages, frameworks, and technical skills'),
  preferredSkills: z.array(z.string()).describe('Nice-to-have skills, secondary tools, bonus experience'),
  experienceRequired: z.string().nullable().describe('Required years of experience or null/UNKNOWN if unmentioned'),
  educationRequired: z.string().nullable().describe('Degrees, diplomas, certifications or null/UNKNOWN'),
  workMode: z.string().nullable().describe('Remote, Hybrid, or Onsite'),
  seniority: z.string().nullable().describe('Seniority level (e.g., Staff, Senior, Lead, Junior, Intern)'),
  responsibilities: z.array(z.string()).describe('Key day-to-day duties'),
  qualifications: z.array(z.string()).describe('Core qualifications'),
  importantRequirements: z.array(z.string()).describe('Special constraints, shifts, notice period limits, or travel'),
  concerns: z.array(z.string()).describe('Potential red flags, e.g. strictly 90 days notice, mandatory in-person onboarding'),
});

export type JobAnalysisResult = z.infer<typeof JobAnalysisSchema>;

export function buildAnalyzeJobPrompt(job: {
  title: string;
  companyName: string;
  location: string;
  descriptionText: string;
  employmentType?: string | null;
  seniorityLevel?: string | null;
}) {
  return `You are an expert AI Technical Recruiter and Career Systems Architect.
Analyze the following LinkedIn job listing strictly and factually.
Do NOT invent information or assume unmentioned skills. If a field is unknown, specify null or "UNKNOWN".

JOB METADATA:
- Title: ${job.title}
- Company: ${job.companyName}
- Location: ${job.location}
- Employment Type: ${job.employmentType || 'Unknown'}
- Stated Seniority: ${job.seniorityLevel || 'Unknown'}

JOB DESCRIPTION:
${job.descriptionText.slice(0, 7000)}

Return a strict JSON object conforming to the schema with:
- requiredSkills: list of mandatory technologies and tools
- preferredSkills: list of nice-to-have tools
- experienceRequired: e.g. "8+ years", "3-5 years", or null
- educationRequired: e.g. "Bachelor's in Computer Science", or null
- workMode: "Remote", "Hybrid", or "Onsite"
- seniority: extracted actual seniority level
- responsibilities: array of main responsibilities (3-6 bullet points)
- qualifications: array of qualifications (3-6 bullet points)
- importantRequirements: special constraints (e.g. "90 days notice period", "citizen of India", "on-call rotation")
- concerns: potential blockers or strict constraints`;
}
