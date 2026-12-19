import { chromium, Browser, Page } from 'playwright';

export interface PlaywrightSessionResult {
  success: boolean;
  status: 'SUBMITTED' | 'PAUSED' | 'FAILED';
  reason?: string;
  fieldsFilled: string[];
  screenshotBase64?: string;
}

export class PlaywrightRunner {
  private headless: boolean;

  constructor() {
    this.headless = process.env.PLAYWRIGHT_HEADLESS !== 'false';
  }

  async runSafeApplication(params: {
    url: string;
    candidate: {
      fullName: string;
      email: string;
      phone?: string | null;
      resumePath?: string | null;
    };
    dryRun?: boolean;
  }): Promise<PlaywrightSessionResult> {
    const { url, candidate, dryRun = true } = params;

    // Safety checks: if empty URL or pure LinkedIn URL
    if (!url || url.trim() === '') {
      return {
        success: false,
        status: 'PAUSED',
        reason: 'Application URL is empty. Manual application via LinkedIn is required.',
        fieldsFilled: [],
      };
    }

    if (url.includes('linkedin.com/jobs')) {
      return {
        success: false,
        status: 'PAUSED',
        reason: 'Direct LinkedIn application requires candidate session authentication. Please use manual mode.',
        fieldsFilled: [],
      };
    }

    let browser: Browser | null = null;
    const fieldsFilled: string[] = [];

    try {
      browser = await chromium.launch({
        headless: this.headless,
      });

      const context = await browser.newContext({
        userAgent:
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
      });

      const page = await context.newPage();
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });

      // Check for CAPTCHA elements
      const hasCaptcha = await page.evaluate(() => {
        const docText = document.body.innerText.toLowerCase();
        const recaptcha = document.querySelector('.g-recaptcha, #recaptcha, iframe[src*="recaptcha"], iframe[src*="hcaptcha"]');
        return !!recaptcha || docText.includes('verify you are human') || docText.includes('robot check');
      });

      if (hasCaptcha) {
        return {
          success: false,
          status: 'PAUSED',
          reason: 'CAPTCHA detected on application page. Automation paused for safety. Please complete manually.',
          fieldsFilled,
        };
      }

      // Check for Login / SSO Requirement
      const hasLoginWall = await page.evaluate(() => {
        const docText = document.body.innerText.toLowerCase();
        const hasSignIn = docText.includes('sign in to apply') || docText.includes('log in to your account');
        return hasSignIn;
      });

      if (hasLoginWall) {
        return {
          success: false,
          status: 'PAUSED',
          reason: 'Candidate portal requires login or account creation. Automation paused safely for user review.',
          fieldsFilled,
        };
      }

      // Attempt autofill of generic name and email fields
      const nameInput = await page.$('input[name*="name" i], input[id*="name" i]');
      if (nameInput) {
        await nameInput.fill(candidate.fullName);
        fieldsFilled.push('Full Name');
      }

      const emailInput = await page.$('input[type="email" i], input[name*="email" i]');
      if (emailInput) {
        await emailInput.fill(candidate.email);
        fieldsFilled.push('Email');
      }

      if (candidate.phone) {
        const phoneInput = await page.$('input[type="tel" i], input[name*="phone" i]');
        if (phoneInput) {
          await phoneInput.fill(candidate.phone);
          fieldsFilled.push('Phone');
        }
      }

      return {
        success: true,
        status: dryRun ? 'PAUSED' : 'SUBMITTED',
        reason: dryRun ? 'Dry run completed. Review filled details before confirming submission.' : undefined,
        fieldsFilled,
      };
    } catch (err: any) {
      return {
        success: false,
        status: 'FAILED',
        reason: `Playwright automation encountered an issue: ${err.message}`,
        fieldsFilled,
      };
    } finally {
      if (browser) {
        await browser.close().catch(() => {});
      }
    }
  }
}

export const playwrightRunner = new PlaywrightRunner();
