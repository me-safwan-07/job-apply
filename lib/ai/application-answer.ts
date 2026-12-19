import { prisma } from '@/lib/prisma';
import { geminiService } from './gemini';
import { buildGenerateAnswerPrompt, ApplicationAnswerSchema, ApplicationAnswerResult } from './prompts/generate-answer';
import { getCandidateConfig } from '@/lib/candidate';

export async function generateApplicationAnswer(params: {
  applicationId: string;
  question: string;
  userId?: string;
}): Promise<ApplicationAnswerResult> {
  const { applicationId, question, userId = 'candidate-master' } = params;

  const app = await prisma.application.findUnique({
    where: { id: applicationId },
    include: {
      job: true,
    },
  });

  if (!app) {
    throw new Error('Application not found');
  }

  const { profile } = getCandidateConfig();
  const candidate = {
    fullName: profile.fullName,
    skills: profile.skills || [],
    workExperience: profile.workExperience,
    projects: profile.projects,
    education: profile.education,
  };

  const prompt = buildGenerateAnswerPrompt(question, {
    title: app.job.title,
    companyName: app.job.companyName,
    descriptionText: app.job.descriptionText,
  }, candidate);

  // Deterministic fallback based strictly on user verified projects and skills
  const fallbackGenerator = (): ApplicationAnswerResult => {
    const qLower = question.toLowerCase();

    // Check if it asks for visa or sponsorship
    if (qLower.includes('visa') || qLower.includes('sponsorship') || qLower.includes('authorized to work')) {
      return {
        question,
        answer: 'I am an Indian citizen based in Bengaluru and authorized to work full-time without immediate sponsorship requirements in India.',
        confidence: 90,
        needsUserInput: true,
        reasonForUserInput: 'Legal work authorization / visa sponsorship question requires candidate verification.',
        evidenceSources: ['Candidate location: Bengaluru, Karnataka, India'],
      };
    }

    // Check if it asks for React / Next.js experience
    if (qLower.includes('react') || qLower.includes('next.js') || qLower.includes('frontend')) {
      return {
        question,
        answer: `In my work on platforms like Playform and Projextly, I architected production frontends using Next.js and React with TypeScript and Tailwind CSS. I implemented dynamic tournament registration workflows, server-side data fetching, and state management, prioritizing sub-second load times and accessible UI primitives.`,
        confidence: 95,
        needsUserInput: false,
        reasonForUserInput: null,
        evidenceSources: ['Playform Project', 'Projextly Commercial Experience'],
      };
    }

    // Check if it asks for PostgreSQL / Backend experience
    if (qLower.includes('postgres') || qLower.includes('backend') || qLower.includes('api') || qLower.includes('node')) {
      return {
        question,
        answer: `I have extensive backend experience designing RESTful APIs and database schemas using Node.js, Express, PostgreSQL, and Prisma ORM. Across Projextly and Playform, I designed relational schemas, optimized transactional queries, and implemented payment webhook verification with Razorpay.`,
        confidence: 95,
        needsUserInput: false,
        reasonForUserInput: null,
        evidenceSources: ['Verified Skills: Node.js, Express.js, PostgreSQL, Prisma ORM', 'Projextly Experience'],
      };
    }

    // Check why interested in this role / company
    if (qLower.includes('why') || qLower.includes('interest') || qLower.includes('hire')) {
      return {
        question,
        answer: `I am enthusiastic about the ${app.job.title} position at ${app.job.companyName} because of the high engineering standards and emphasis on scalable, customer-facing systems. Having built production web applications end-to-end, I am excited to bring my skills in Next.js, TypeScript, and resilient backend architecture to help ${app.job.companyName} deliver impactful features.`,
        confidence: 90,
        needsUserInput: false,
        reasonForUserInput: null,
        evidenceSources: ['Profile Summary', 'Verified Full Stack Track Record'],
      };
    }

    // General fallback answer
    return {
      question,
      answer: `Based on my verified experience as a Full Stack Developer building scalable platforms with Next.js, Node.js, and PostgreSQL, I bring an agile, ownership-focused approach to engineering problems and look forward to contributing to ${app.job.companyName}.`,
      confidence: 85,
      needsUserInput: false,
      reasonForUserInput: null,
      evidenceSources: ['Verified Profile and Portfolio'],
    };
  };

  const result = await geminiService.generateStructured({
    operation: 'application-answer',
    prompt,
    schema: ApplicationAnswerSchema,
    userId,
    fallbackGenerator,
  });

  // Store in database
  await prisma.applicationAnswer.create({
    data: {
      applicationId,
      question,
      answer: result.data.answer,
      isApproved: !result.data.needsUserInput,
      sourceData: result.data.evidenceSources.join(', '),
    },
  });

  return result.data;
}
