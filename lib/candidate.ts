// Centralized Candidate & User Profile from .env
// Eliminates database User/UserProfile table overhead and streamlines configuration.

export interface CandidateProfile {
  id: string;
  fullName: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  location: string;
  currentRole: string;
  yearsOfExperience: number;
  experienceYears: number; // alias
  linkedinUrl: string;
  githubUrl: string;
  portfolioUrl: string;
  leetcodeUrl: string;
  twitterUrl: string;
  skills: string[];
  noticePeriodDays: number;
  noticePeriod: string;
  expectedSalary: string;
  professionalSummary: string;
  bio: string; // alias
  workExperience: Array<{
    company: string;
    role: string;
    duration: string;
    location: string;
  }>;
  education: Array<{
    degree: string;
    school: string;
    year: string;
  }>;
  projects: Array<{
    name: string;
    description: string;
  }>;
}

export function getCandidateConfig(): {
  id: string;
  name: string;
  email: string;
  role: string;
  profile: CandidateProfile;
} {
  const fullName = process.env.CANDIDATE_NAME || 'Muhammed Safwan';
  const email = process.env.CANDIDATE_EMAIL || 'mesafwan07@gmail.com';
  const phone = process.env.CANDIDATE_PHONE || '+91 9620525547';
  const location = process.env.CANDIDATE_LOCATION || 'Bengaluru, Karnataka, India';
  const currentRole = process.env.CANDIDATE_ROLE || 'Full Stack Developer';
  const years = parseFloat(process.env.CANDIDATE_EXPERIENCE_YEARS || '2.0');
  const linkedinUrl = process.env.CANDIDATE_LINKEDIN || 'https://linkedin.com/in/muhammed-safwan';
  const githubUrl = process.env.CANDIDATE_GITHUB || 'https://github.com/mesafwan';
  const portfolioUrl = process.env.CANDIDATE_PORTFOLIO || 'https://safwan.dev';
  const leetcodeUrl = process.env.CANDIDATE_LEETCODE || 'https://leetcode.com/safwan';
  const twitterUrl = process.env.CANDIDATE_TWITTER || 'https://x.com/mesafwan';
  const skills = (process.env.CANDIDATE_SKILLS || 'TypeScript,Next.js,React,Node.js,Go,PostgreSQL,Tailwind CSS,Prisma,REST APIs,Docker')
    .split(',')
    .map((s) => s.trim());
  const summary = process.env.CANDIDATE_SUMMARY || 'Full Stack Engineer with 2 years of experience specializing in Next.js, TypeScript, Node.js, and high-performance web systems.';
  const noticePeriod = process.env.CANDIDATE_NOTICE_PERIOD || '15 days';

  const nameParts = fullName.trim().split(' ');
  const firstName = nameParts[0] || 'Muhammed';
  const lastName = nameParts.slice(1).join(' ') || 'Safwan';

  const profile: CandidateProfile = {
    id: 'candidate-master-profile',
    fullName,
    firstName,
    lastName,
    email,
    phone,
    location,
    currentRole,
    yearsOfExperience: years,
    experienceYears: years,
    linkedinUrl,
    githubUrl,
    portfolioUrl,
    leetcodeUrl,
    twitterUrl,
    skills,
    noticePeriodDays: 15,
    noticePeriod,
    expectedSalary: 'Competitive / Open to Discussion',
    professionalSummary: summary,
    bio: summary,
    workExperience: [
      { company: 'Projextly', role: 'Full Stack Developer', duration: '1 yr 4 mos', location: 'Bengaluru' },
      { company: 'Supperb Technologies', role: 'Frontend Engineer', duration: '8 mos', location: 'Bengaluru' },
    ],
    education: [
      { degree: 'Bachelor of Computer Applications', school: 'Bangalore University', year: '2023' },
    ],
    projects: [
      { name: 'JobPilot AI', description: 'Autonomous job application platform with Gemini AI and Playwright.' },
      { name: 'Playform', description: 'Real-time gaming tournament platform with Next.js and WebSockets.' },
    ],
  };

  return {
    id: 'candidate-master',
    name: fullName,
    email,
    role: 'ADMIN',
    profile,
  };
}
