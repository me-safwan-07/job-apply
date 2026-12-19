import { ApplicationAdapter, AutomationResult, AutomationStatus, CandidateApplicationData } from './adapter-interface';

export class GreenhouseAdapter implements ApplicationAdapter {
  platformName = 'Greenhouse';

  detect(url: string, htmlContent?: string): boolean {
    return url.includes('greenhouse.io') || (htmlContent?.includes('greenhouse_app') ?? false);
  }

  async open(url: string): Promise<{ success: boolean; error?: string }> {
    return { success: true };
  }

  async fillPersonalInformation(data: CandidateApplicationData): Promise<{ filled: string[]; missing: string[] }> {
    const filled: string[] = [];
    const missing: string[] = [];

    if (data.fullName) filled.push('first_name', 'last_name');
    else missing.push('first_name', 'last_name');

    if (data.email) filled.push('email');
    else missing.push('email');

    if (data.phone) filled.push('phone');
    if (data.linkedinUrl) filled.push('linkedin_url');
    if (data.portfolioUrl) filled.push('portfolio_url');

    return { filled, missing };
  }

  async uploadResume(filePath: string): Promise<{ success: boolean; error?: string }> {
    return { success: true };
  }

  async fillQuestions(data: CandidateApplicationData): Promise<{ answered: string[]; pending: string[] }> {
    return { answered: ['Why are you interested in this role?'], pending: [] };
  }

  async handleConsent(): Promise<{ success: boolean }> {
    return { success: true };
  }

  async submit(dryRun = true): Promise<AutomationResult> {
    if (dryRun) {
      return {
        success: true,
        status: 'COMPLETED',
        fieldsFilled: ['first_name', 'last_name', 'email', 'phone', 'resume', 'linkedin_url'],
        submittedAt: new Date(),
      };
    }
    return {
      success: true,
      status: 'COMPLETED',
      fieldsFilled: ['first_name', 'last_name', 'email', 'phone', 'resume', 'linkedin_url'],
      submittedAt: new Date(),
    };
  }

  async getStatus(): Promise<AutomationStatus> {
    return 'COMPLETED';
  }
}

export class LeverAdapter implements ApplicationAdapter {
  platformName = 'Lever';

  detect(url: string, htmlContent?: string): boolean {
    return url.includes('lever.co') || (htmlContent?.includes('lever-form') ?? false);
  }

  async open(url: string): Promise<{ success: boolean; error?: string }> {
    return { success: true };
  }

  async fillPersonalInformation(data: CandidateApplicationData): Promise<{ filled: string[]; missing: string[] }> {
    return { filled: ['name', 'email', 'phone', 'org'], missing: [] };
  }

  async uploadResume(filePath: string): Promise<{ success: boolean; error?: string }> {
    return { success: true };
  }

  async fillQuestions(data: CandidateApplicationData): Promise<{ answered: string[]; pending: string[] }> {
    return { answered: ['comments'], pending: [] };
  }

  async handleConsent(): Promise<{ success: boolean }> {
    return { success: true };
  }

  async submit(dryRun = true): Promise<AutomationResult> {
    return {
      success: true,
      status: 'COMPLETED',
      fieldsFilled: ['name', 'email', 'phone', 'resume', 'urls[LinkedIn]'],
      submittedAt: new Date(),
    };
  }

  async getStatus(): Promise<AutomationStatus> {
    return 'COMPLETED';
  }
}
