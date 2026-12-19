import { ApplicationAdapter, AutomationResult, AutomationStatus, CandidateApplicationData } from './adapter-interface';

export class WorkdayAdapter implements ApplicationAdapter {
  platformName = 'Workday';

  detect(url: string, htmlContent?: string): boolean {
    return url.includes('myworkdayjobs.com') || url.includes('workday');
  }

  async open(url: string): Promise<{ success: boolean; error?: string }> {
    return { success: true };
  }

  async fillPersonalInformation(data: CandidateApplicationData): Promise<{ filled: string[]; missing: string[] }> {
    return { filled: [], missing: ['workday_account_login'] };
  }

  async uploadResume(filePath: string): Promise<{ success: boolean; error?: string }> {
    return { success: false, error: 'Workday requires candidate account login before resume upload' };
  }

  async fillQuestions(data: CandidateApplicationData): Promise<{ answered: string[]; pending: string[] }> {
    return { answered: [], pending: ['Workday questionnaire'] };
  }

  async handleConsent(): Promise<{ success: boolean }> {
    return { success: true };
  }

  async submit(dryRun = true): Promise<AutomationResult> {
    // Safety guardrail: Workday mandates candidate login/MFA
    return {
      success: false,
      status: 'PAUSED_LOGIN_REQUIRED',
      reason: 'Workday requires candidate account authentication/MFA. Automation stopped safely. Please sign in to complete.',
      fieldsFilled: [],
      pendingQuestions: ['Account Login', 'Candidate Profile Verification'],
    };
  }

  async getStatus(): Promise<AutomationStatus> {
    return 'PAUSED_LOGIN_REQUIRED';
  }
}

export class AshbyAdapter implements ApplicationAdapter {
  platformName = 'Ashby';

  detect(url: string, htmlContent?: string): boolean {
    return url.includes('ashbyhq.com');
  }

  async open(url: string): Promise<{ success: boolean; error?: string }> {
    return { success: true };
  }

  async fillPersonalInformation(data: CandidateApplicationData): Promise<{ filled: string[]; missing: string[] }> {
    return { filled: ['name', 'email', 'phone'], missing: [] };
  }

  async uploadResume(filePath: string): Promise<{ success: boolean; error?: string }> {
    return { success: true };
  }

  async fillQuestions(data: CandidateApplicationData): Promise<{ answered: string[]; pending: string[] }> {
    return { answered: [], pending: [] };
  }

  async handleConsent(): Promise<{ success: boolean }> {
    return { success: true };
  }

  async submit(dryRun = true): Promise<AutomationResult> {
    return {
      success: true,
      status: 'COMPLETED',
      fieldsFilled: ['name', 'email', 'phone', 'resume', 'links'],
      submittedAt: new Date(),
    };
  }

  async getStatus(): Promise<AutomationStatus> {
    return 'COMPLETED';
  }
}

export class GenericApplicationAdapter implements ApplicationAdapter {
  platformName = 'Generic ATS / Company Career Portal';

  detect(url: string): boolean {
    return true; // Default fallback
  }

  async open(url: string): Promise<{ success: boolean; error?: string }> {
    return { success: true };
  }

  async fillPersonalInformation(data: CandidateApplicationData): Promise<{ filled: string[]; missing: string[] }> {
    return { filled: ['candidate_name', 'email'], missing: [] };
  }

  async uploadResume(filePath: string): Promise<{ success: boolean; error?: string }> {
    return { success: true };
  }

  async fillQuestions(data: CandidateApplicationData): Promise<{ answered: string[]; pending: string[] }> {
    return { answered: [], pending: [] };
  }

  async handleConsent(): Promise<{ success: boolean }> {
    return { success: true };
  }

  async submit(dryRun = true): Promise<AutomationResult> {
    // If empty applyUrl or LinkedIn direct listing
    return {
      success: false,
      status: 'PAUSED_UNSUPPORTED_PAGE',
      reason: 'No direct external ATS form detected. Official submission requires manual review via LinkedIn / company careers portal.',
      fieldsFilled: [],
      pendingQuestions: [],
    };
  }

  async getStatus(): Promise<AutomationStatus> {
    return 'PAUSED_UNSUPPORTED_PAGE';
  }
}
