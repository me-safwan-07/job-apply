import { z } from 'zod';

export const MatchRecommendationEnum = z.enum([
  'STRONG_MATCH',
  'POSSIBLE_MATCH',
  'WEAK_MATCH',
  'NOT_ELIGIBLE',
  'NEEDS_REVIEW',
]);

export const JobMatchSchema = z.object({
  matchScore: z.number().min(0).max(100),
  skillMatch: z.number().min(0).max(100),
  experienceMatch: z.number().min(0).max(100),
  locationMatch: z.number().min(0).max(100),
  educationMatch: z.number().min(0).max(100),
  roleMatch: z.number().min(0).max(100),
  overallMatch: z.number().min(0).max(100),
  matchingSkills: z.array(z.string()),
  missingSkills: z.array(z.string()),
  concerns: z.array(z.string()),
  recommendation: MatchRecommendationEnum,
  strategyNotes: z.string().describe('Actionable advice for the candidate to maximize application success or rationale for why to skip'),
});

export type JobMatchResult = z.infer<typeof JobMatchSchema>;

export function buildMatchJobPrompt(
  job: {
    title: string;
    companyName: string;
    location: string;
    descriptionText: string;
  },
  candidate: {
    fullName: string;
    currentRole: string;
    yearsOfExperience: number;
    location: string;
    skills: string[];
    education: any;
    workExperience: any;
    projects: any;
    preferredLocations?: string[];
  }
) {
  return `You are an objective AI career matching engine. Compare the candidate's VERIFIED background against the job description.
Do NOT hallucinate skills or experience for the candidate. If the candidate has 2 years of experience and the role asks for 8+ years, accurately reflect that experience mismatch.

CANDIDATE VERIFIED PROFILE:
- Name: ${candidate.fullName}
- Current Role: ${candidate.currentRole}
- Years of Experience: ${candidate.yearsOfExperience}
- Location: ${candidate.location}
- Verified Skills: ${candidate.skills.join(', ')}
- Education: ${JSON.stringify(candidate.education)}
- Work Experience: ${JSON.stringify(candidate.workExperience)}
- Key Projects: ${JSON.stringify(candidate.projects)}

TARGET JOB:
- Title: ${job.title}
- Company: ${job.companyName}
- Location: ${job.location}
- Description:
${job.descriptionText.slice(0, 5000)}

Calculate scores from 0-100:
- skillMatch: percentage of mandatory technical skills candidate has verified evidence for
- experienceMatch: score comparing candidate years of experience against seniority requirement
- locationMatch: score based on location proximity or remote feasibility
- educationMatch: score based on degree relevance
- roleMatch: relevance to current trajectory
- overallMatch: weighted average
- recommendation: ONE OF: STRONG_MATCH (>=80%), POSSIBLE_MATCH (60-79%), WEAK_MATCH (40-59%), NOT_ELIGIBLE (critical blocker like visa/legal/experience cliff), NEEDS_REVIEW (requires user decision)
- matchingSkills: array of skills verified in candidate profile that match the job
- missingSkills: skills requested in job that candidate does NOT possess
- concerns: specific mismatch flags (e.g., "Role requires 8+ years, candidate has 2 years")
- strategyNotes: concise tactical advice for this application`;
}
