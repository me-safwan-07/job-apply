import { NextRequest, NextResponse } from 'next/server';
import { getCandidateConfig } from '@/lib/candidate';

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

export async function GET(req: NextRequest) {
  try {
    const { profile } = getCandidateConfig();

    return NextResponse.json(
      {
        success: true,
        candidate: profile,
        backendVersion: '1.0.0',
        status: 'ready',
      },
      { headers: corsHeaders }
    );
  } catch (error: any) {
    console.error('Extension sync error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500, headers: corsHeaders }
    );
  }
}
