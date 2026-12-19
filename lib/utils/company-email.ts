/**
 * Company Website Domain and Recruiter Email Extractor Utility
 */

export interface SuggestedCompanyEmail {
  email: string;
  label: string;
  role: string;
}

export interface CompanyEmailInfo {
  domain: string;
  primaryEmail: string;
  suggestedEmails: SuggestedCompanyEmail[];
  websiteUrl: string | null;
}

/**
 * Clean and extract a canonical root domain from a website URL or company name
 */
export function extractCompanyDomain(website?: string | null, companyName?: string | null): string {
  if (website && typeof website === 'string' && website.trim() !== '') {
    try {
      let raw = website.trim();
      if (!raw.startsWith('http://') && !raw.startsWith('https://')) {
        raw = `https://${raw}`;
      }
      const parsed = new URL(raw);
      let host = parsed.hostname.toLowerCase();

      // Strip common subdomains
      host = host.replace(/^(www\.|careers\.|jobs\.|about\.|work\.|in\.|corp\.)/, '');

      // Check if it looks like a valid domain with at least one dot
      if (host.includes('.') && !host.endsWith('.')) {
        return host;
      }
    } catch (e) {
      // Fall through to companyName fallback
    }
  }

  // Fallback to companyName slug
  if (companyName && typeof companyName === 'string') {
    const cleaned = companyName
      .toLowerCase()
      .replace(/(\b(inc|ltd|llc|group|technologies|solutions|corp|corporation|services|pvt|private|limited)\b)/gi, '')
      .replace(/[^a-z0-9]/g, '')
      .trim();

    if (cleaned.length >= 2) {
      return `${cleaned}.com`;
    }
  }

  return 'company.com';
}

/**
 * Generate standard HR and recruiting email patterns for a company
 */
export function getCompanyEmailInfo(website?: string | null, companyName?: string | null): CompanyEmailInfo {
  const domain = extractCompanyDomain(website, companyName);

  const suggestedEmails: SuggestedCompanyEmail[] = [
    { email: `hr@${domain}`, label: 'HR / People Team', role: 'Human Resources' },
    { email: `careers@${domain}`, label: 'Careers Desk', role: 'Job Openings' },
    { email: `jobs@${domain}`, label: 'Recruitment Inbox', role: 'Talent Acquisition' },
    { email: `talent@${domain}`, label: 'Talent Sourcing', role: 'Talent Partner' },
    { email: `recruiting@${domain}`, label: 'Recruiting Lead', role: 'Hiring Operations' },
  ];

  return {
    domain,
    primaryEmail: `hr@${domain}`,
    suggestedEmails,
    websiteUrl: website || (domain !== 'company.com' ? `https://${domain}` : null),
  };
}
