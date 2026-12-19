import { z } from 'zod';

export const ApplicationAnswerSchema = z.object({
  question: z.string(),
  answer: z.string(),
  confidence: z.number().min(0).max(100),
  needsUserInput: z.boolean(),
  reasonForUserInput: z.string().nullable(),
  evidenceSources: z.array(z.string()).describe('Specific projects, experiences, or profile fields used as factual basis'),
});

export type ApplicationAnswerResult = z.infer<typeof ApplicationAnswerSchema>;

export function buildGenerateAnswerPrompt(
  question: string,
  job: {
    title: string;
    companyName: string;
    descriptionText: string;
  },
  candidate: {
    fullName: string;
    skills: string[];
    workExperience: any;
    projects: any;
    education: any;
  }
) {
  return `You are an AI Application Assistant operating under STRICT TRUTH VERIFICATION.
You are generating a response to an application question for ${job.title} at ${job.companyName}.

RULES:
1. ONLY utilize verified claims from the candidate's profile.
2. NEVER invent years of experience, fake degrees, companies not worked at, or tools never used.
3. If the question requires subjective legal or personal information (such as visa sponsorship, clearance, criminal history, specific salary demands), set "needsUserInput" to true and state why in "reasonForUserInput".
4. Keep the answer professional, persuasive, concise, and authentic.

QUESTION:
"${question}"

CANDIDATE EVIDENCE:
- Name: ${candidate.fullName}
- Skills: ${candidate.skills.join(', ')}
- Work Experience: ${JSON.stringify(candidate.workExperience)}
- Projects: ${JSON.stringify(candidate.projects)}
- Education: ${JSON.stringify(candidate.education)}

Return a JSON object conforming to the schema.`;
}
