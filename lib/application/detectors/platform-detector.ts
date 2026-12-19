export type DetectedPlatform = 'greenhouse' | 'lever' | 'workday' | 'ashby' | 'linkedin' | 'generic';

export function detectApplicationPlatform(url: string, htmlContent?: string): DetectedPlatform {
  if (!url) return 'generic';

  const lowerUrl = url.toLowerCase();
  const lowerHtml = (htmlContent || '').toLowerCase();

  if (lowerUrl.includes('greenhouse.io') || lowerHtml.includes('id="greenhouse_app"') || lowerHtml.includes('gh_jid')) {
    return 'greenhouse';
  }

  if (lowerUrl.includes('lever.co') || lowerHtml.includes('lever-form') || lowerHtml.includes('class="lever-')) {
    return 'lever';
  }

  if (lowerUrl.includes('myworkdayjobs.com') || lowerUrl.includes('workday') || lowerHtml.includes('wd-app')) {
    return 'workday';
  }

  if (lowerUrl.includes('ashbyhq.com') || lowerHtml.includes('ashby-application-form')) {
    return 'ashby';
  }

  if (lowerUrl.includes('linkedin.com/jobs')) {
    return 'linkedin';
  }

  return 'generic';
}
