export type AutomationStatus =
  | 'DETECTED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'PAUSED_CAPTCHA'
  | 'PAUSED_LOGIN_REQUIRED'
  | 'PAUSED_MFA'
  | 'PAUSED_SUBJECTIVE_QUESTION'
  | 'PAUSED_UNSUPPORTED_PAGE'
  | 'FAILED';

export interface AutomationResult {
  success: boolean;
  status: AutomationStatus;
  reason?: string;
  fieldsFilled: string[];
  pendingQuestions?: string[];
  screenshotPath?: string;
  submittedAt?: Date;
}

export interface CandidateApplicationData {
  fullName: string;
  email: string;
  phone?: string | null;
  location?: string | null;
  linkedinUrl?: string | null;
  githubUrl?: string | null;
  portfolioUrl?: string | null;
  resumeFilePath?: string | null;
  coverLetter?: string | null;
  answers?: Record<string, string>;
}

export interface ApplicationAdapter {
  platformName: string;
  detect(url: string, htmlContent?: string): boolean;
  open(url: string): Promise<{ success: boolean; error?: string }>;
  fillPersonalInformation(data: CandidateApplicationData): Promise<{ filled: string[]; missing: string[] }>;
  uploadResume(filePath: string): Promise<{ success: boolean; error?: string }>;
  fillQuestions(data: CandidateApplicationData): Promise<{ answered: string[]; pending: string[] }>;
  handleConsent(): Promise<{ success: boolean }>;
  submit(dryRun?: boolean): Promise<AutomationResult>;
  getStatus(): Promise<AutomationStatus>;
}
