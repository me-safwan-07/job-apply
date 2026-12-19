// Normalization helper for Apify LinkedIn Scraper outputs
// Supports curious_coder, anchor, apify official, harvest, and generic linkedin scrapers

export interface NormalizedApifyJob {
  id: string;
  trackingId?: string | null;
  refId?: string | null;
  link: string;
  title: string;
  companyName: string;
  companyLinkedinUrl?: string | null;
  companyLogo?: string | null;
  location: string;
  postedAt?: Date | null;
  benefits?: any;
  descriptionHtml: string;
  descriptionText: string;
  applicantsCount?: string | null;
  applyUrl?: string | null;
  salary?: string | null;
  seniorityLevel?: string | null;
  employmentType?: string | null;
  jobFunction?: string | null;
  industries?: string | null;
  inputUrl?: string | null;
  companyAddress?: any;
  companyWebsite?: string | null;
  companySlogan?: string | null;
  companyDescription?: string | null;
  companyEmployeesCount?: number | null;
  jobPosterName?: string | null;
  jobPosterTitle?: string | null;
  jobPosterPhoto?: string | null;
  jobPosterProfileUrl?: string | null;
  rawData: any;
}

export function normalizeApifyJob(raw: any, indexFallback: number = 0): NormalizedApifyJob {
  // Extract or generate unique ID
  let id = String(
    raw.id ||
    raw.jobId ||
    raw.job_id ||
    raw.urn ||
    raw.linkedinJobId ||
    ''
  ).trim();

  const link = String(
    raw.link ||
    raw.url ||
    raw.jobUrl ||
    raw.linkedinUrl ||
    raw.applyUrl ||
    ''
  ).trim();

  // If no explicit ID, extract from URL (e.g. /jobs/view/staff-engineer-4452224060 or ?currentJobId=4452224060)
  if (!id && link) {
    const urlMatch = link.match(/\/view\/.*?(\d{8,14})/i) ||
                     link.match(/currentJobId=(\d{8,14})/i) ||
                     link.match(/jobs\/(\d{8,14})/i) ||
                     link.match(/-(\d{8,14})\b/);
    if (urlMatch && urlMatch[1]) {
      id = urlMatch[1];
    }
  }

  // Final fallback ID
  if (!id) {
    id = `apify-${Date.now()}-${indexFallback}-${Math.random().toString(36).substring(2, 7)}`;
  }

  const title = String(raw.title || raw.jobTitle || raw.position || raw.role || 'Untitled Position').trim();
  const companyName = String(
    raw.companyName ||
    raw.company ||
    raw.company_name ||
    raw.hiringOrganization ||
    raw.organization ||
    'Confidential Employer'
  ).trim();

  let postedAt: Date | null = null;
  const rawDate = raw.postedAt || raw.postedDate || raw.datePosted || raw.listedAt || raw.createdAt;
  if (rawDate) {
    try {
      const d = new Date(rawDate);
      if (!isNaN(d.getTime())) postedAt = d;
    } catch (_) {}
  }

  // HTML & Plain text descriptions
  const descriptionHtml = String(raw.descriptionHtml || raw.description || raw.html || raw.jobDescription || '').trim();
  let descriptionText = String(raw.descriptionText || raw.text || raw.description || '').trim();
  if (!descriptionText && descriptionHtml) {
    // Strip basic html tags for plain text
    descriptionText = descriptionHtml.replace(/<[^>]*>?/gm, ' ').replace(/\s+/g, ' ').trim();
  }

  // Recruiter / Job poster info
  const jobPoster = raw.jobPoster || raw.recruiter || raw.postedBy || {};
  const jobPosterName = String(
    raw.jobPosterName ||
    raw.recruiterName ||
    jobPoster.name ||
    jobPoster.fullName ||
    ''
  ).trim() || null;

  const jobPosterTitle = String(
    raw.jobPosterTitle ||
    raw.recruiterTitle ||
    jobPoster.title ||
    jobPoster.headline ||
    ''
  ).trim() || null;

  const jobPosterPhoto = String(
    raw.jobPosterPhoto ||
    raw.recruiterPhoto ||
    jobPoster.photo ||
    jobPoster.imageUrl ||
    ''
  ).trim() || null;

  const jobPosterProfileUrl = String(
    raw.jobPosterProfileUrl ||
    raw.recruiterProfileUrl ||
    jobPoster.link ||
    jobPoster.profileUrl ||
    ''
  ).trim() || null;

  return {
    id,
    trackingId: raw.trackingId || null,
    refId: raw.refId || null,
    link: link || (id ? `https://www.linkedin.com/jobs/view/${id}` : ''),
    title,
    companyName,
    companyLinkedinUrl: raw.companyLinkedinUrl || raw.company_url || raw.companyUrl || null,
    companyLogo: raw.companyLogo || raw.company_logo || raw.logo || null,
    location: String(raw.location || raw.jobLocation || raw.formattedLocation || 'Bengaluru, India').trim(),
    postedAt,
    benefits: Array.isArray(raw.benefits) ? raw.benefits : [],
    descriptionHtml,
    descriptionText,
    applicantsCount: raw.applicantsCount ? String(raw.applicantsCount) : null,
    applyUrl: raw.applyUrl || raw.externalApplyLink || raw.applicationUrl || raw.easyApplyUrl || null,
    salary: raw.salary || raw.compensation || raw.salaryText || null,
    seniorityLevel: raw.seniorityLevel || raw.seniority || raw.experienceLevel || null,
    employmentType: raw.employmentType || raw.jobType || raw.type || null,
    jobFunction: raw.jobFunction || raw.function || null,
    industries: raw.industries || raw.industry || null,
    inputUrl: raw.inputUrl || null,
    companyAddress: raw.companyAddress || null,
    companyWebsite: raw.companyWebsite || raw.company_website || null,
    companySlogan: raw.companySlogan || null,
    companyDescription: raw.companyDescription || null,
    companyEmployeesCount: raw.companyEmployeesCount ? parseInt(String(raw.companyEmployeesCount).replace(/\D/g, ''), 10) : null,
    jobPosterName,
    jobPosterTitle,
    jobPosterPhoto,
    jobPosterProfileUrl,
    rawData: raw,
  };
}
