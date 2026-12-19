import { NextRequest, NextResponse } from 'next/server';
import { geminiService } from '@/lib/ai/gemini';
import { getCandidateConfig } from '@/lib/candidate';
import { z } from 'zod';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: corsHeaders,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { question, jobTitle, companyName, jobDescription } = body;

    if (!question) {
      return NextResponse.json(
        { success: false, error: 'Question is required' },
        { status: 400, headers: corsHeaders }
      );
    }

    const { profile } = getCandidateConfig();

    const candidateContext = {
      fullName: profile.fullName,
      currentRole: profile.currentRole,
      experienceYears: profile.yearsOfExperience,
      location: profile.location,
      skills: profile.skills,
      workExperience: profile.workExperience,
    };

    const qLower = question.toLowerCase();

    // Fast heuristic matchers for common screening questions
    if (qLower.includes('years of experience') || qLower.includes('how many years')) {
      return NextResponse.json({
        success: true,
        answer: '2',
        shortAnswer: '2',
      }, { headers: corsHeaders });
    }

    if (qLower.includes('notice period') || qLower.includes('how soon can you start') || qLower.includes('availability')) {
      return NextResponse.json({
        success: true,
        answer: 'I can join within 15 days or immediately depending on requirements.',
        shortAnswer: '15 days',
      }, { headers: corsHeaders });
    }

    if (qLower.includes('visa') || qLower.includes('sponsorship') || qLower.includes('authorized to work')) {
      return NextResponse.json({
        success: true,
        answer: 'Yes, I am an Indian citizen based in Bengaluru and authorized to work full-time without requiring visa sponsorship in India.',
        shortAnswer: 'Yes',
      }, { headers: corsHeaders });
    }

    if (qLower.includes('current ctc') || qLower.includes('current compensation') || qLower.includes('current salary')) {
      return NextResponse.json({
        success: true,
        answer: 'Open to discuss during the recruitment process.',
        shortAnswer: 'Negotiable',
      }, { headers: corsHeaders });
    }

    if (qLower.includes('expected ctc') || qLower.includes('expected salary')) {
      return NextResponse.json({
        success: true,
        answer: 'Competitive and aligned with industry standards for this role.',
        shortAnswer: 'Negotiable / Market Rate',
      }, { headers: corsHeaders });
    }

    if (qLower.includes('relocate') || qLower.includes('willing to relocate') || qLower.includes('work in office') || qLower.includes('hybrid')) {
      return NextResponse.json({
        success: true,
        answer: 'Yes, I am based in Bengaluru and fully comfortable working in-office, hybrid, or remote.',
        shortAnswer: 'Yes',
      }, { headers: corsHeaders });
    }

    // Structured Gemini call
    const systemPrompt = `You are an elite career copilot assisting candidate Muhammed Safwan (Full Stack Developer, 2 years experience with Next.js, TypeScript, React, Node.js, Go, PostgreSQL).
Answer the job application question concisely, professionally, with high confidence and zero hallucinations.
Keep answer under 100-150 words. First-person voice ("I").
Job Context:
Role: ${jobTitle || 'Software Engineer'}
Company: ${companyName || 'Target Company'}
Job Overview: ${(jobDescription || '').slice(0, 500)}`;

    const userPrompt = `Question to answer on the application form:
"${question}"

Return JSON matching { "answer": string } with a compelling, factual answer highlighting relevant experience in full-stack engineering, clean code, and fast delivery.`;

    const fallbackText = `With 2 years of experience specializing in full-stack engineering using TypeScript, Next.js, React, and Node.js, I have built and delivered scalable web applications with strong architectural foundations. I am passionate about crafting reliable user experiences, clean APIs, and rapid feature development that directly moves key business metrics for ${companyName || 'your team'}.`;

    const answerSchema = z.object({
      answer: z.string(),
    });

    const result = await geminiService.generateStructured<{ answer: string }>({
      operation: 'EXTENSION_ANSWER',
      prompt: `${systemPrompt}\n\n${userPrompt}`,
      schema: answerSchema,
      fallbackGenerator: () => ({ answer: fallbackText }),
    });

    return NextResponse.json({
      success: true,
      answer: result.data.answer,
    }, { headers: corsHeaders });
  } catch (error: any) {
    console.error('Extension answer error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500, headers: corsHeaders }
    );
  }
}
