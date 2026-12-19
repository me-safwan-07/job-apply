const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding for JobPilot AI...');

  // 1. Create or upsert primary user (Muhammed Safwan)
  const passwordHash = await bcrypt.hash('Password123!', 10);
  const user = await prisma.user.upsert({
    where: { email: 'mesafwan07@gmail.com' },
    update: {
      name: 'MUHAMMED SAFWAN',
      passwordHash,
      role: 'ADMIN',
    },
    create: {
      email: 'mesafwan07@gmail.com',
      name: 'MUHAMMED SAFWAN',
      passwordHash,
      role: 'ADMIN',
    },
  });
  console.log(`👤 User verified: ${user.name} (${user.email})`);

  // 2. Verified Profile Information from Resume
  const verifiedProfile = {
    fullName: 'MUHAMMED SAFWAN',
    email: 'mesafwan07@gmail.com',
    phone: '+91 9620525547',
    location: 'Bengaluru, Karnataka, India',
    linkedinUrl: 'https://linkedin.com/in/muhammed-safwan',
    githubUrl: 'https://github.com/safwan',
    portfolioUrl: 'https://www.muhammadsafwan.com',
    currentRole: 'Full Stack Developer',
    yearsOfExperience: 2.0,
    noticePeriodDays: 0,
    expectedSalary: '₹1,500,000 - ₹2,500,000',
    preferredSalary: '₹2,000,000',
    currentSalary: '₹1,200,000',
    preferredLocations: ['Bengaluru, Karnataka, India', 'Remote', 'Hyderabad', 'Pune'],
    workMode: 'ANY',
    willingToRelocate: true,
    professionalSummary:
      'Full Stack Developer with hands-on experience building and shipping production web application using Next.js, TypeScript, Node.js and PostgreSQL. Skilled in payment integration, authentication systems, and CI/CD deployment. Proven ability to independently design, develop, and manage multi-application platforms from concept to launch.',
    skills: [
      'JavaScript',
      'TypeScript',
      'Python',
      'React.js',
      'Next.js',
      'Tailwind CSS',
      'ShadCN UI',
      'Redux',
      'Context API',
      'Node.js',
      'Express.js',
      'REST APIs',
      'WebSockets',
      'MongoDB',
      'PostgreSQL',
      'Redis',
      'Prisma',
      'Drizzle ORM',
      'Supabase',
      'Firebase',
      'Vercel',
      'AWS',
      'Docker',
      'GitHub Actions',
      'CI/CD',
      'Jest',
      'Playwright',
      'Postman',
      'Git',
    ],
    programmingLanguages: ['JavaScript', 'TypeScript', 'Python', 'SQL'],
    frameworks: ['Next.js', 'React.js', 'Node.js', 'Express.js', 'Tailwind CSS'],
    databases: ['PostgreSQL', 'MongoDB', 'Redis', 'Supabase', 'Firebase'],
    cloudTechnologies: ['Vercel', 'AWS', 'Docker'],
    devOpsTools: ['GitHub Actions', 'CI/CD', 'Git', 'Docker'],
    testingTools: ['Jest', 'Playwright', 'Postman'],
    softSkills: ['Problem-solving', 'Communication', 'Teamwork', 'Time Management'],
    certifications: [
      'Mercuria Hackathon India 2024: Built a Blockchain + AI full-stack prototype in a team',
      'Hacktoberfest 2024: 4 merged open-source pull requests',
    ],
    education: [
      {
        institution: 'Mangalore University',
        degree: 'Bachelor of Commerce in Computer Applications',
        duration: '2022 – 2025',
        location: 'Karnataka, India',
      },
    ],
    workExperience: [
      {
        company: 'Projextly',
        role: 'Freelance Full Stack Developer',
        duration: 'October 2025 – Present',
        location: 'Remote',
        highlights: [
          'Built and maintained a commercial platform providing free and paid college projects for students.',
          'Developed and managed three applications: User Website, Admin Dashboard, and Documentation Portal.',
          'Implemented Razorpay payment integration and centralized project management workflows.',
          'Used Next.js, TypeScript, Prisma, PostgreSQL, and Turborepo for scalable development.',
        ],
      },
      {
        company: 'Supperb',
        role: 'Full Stack Developer Intern',
        duration: 'July 2025 – September 2025',
        location: 'Remote',
        highlights: [
          'Developed and maintained production-ready web applications using Next.js, TypeScript, and Node.js.',
          'Implemented secure authentication and authorization using email/password and OAuth.',
          'Deployed applications on Vercel with CI/CD pipelines for automated releases.',
        ],
      },
    ],
    projects: [
      {
        name: 'Playform - Player Registration and Match Management Platform',
        techStack: 'Next.js, TypeScript, Prisma, PostgreSQL, Razorpay, Tailwind CSS',
        highlights: [
          'Built a full-stack platform for player registration and tournament management.',
          'Created dynamic registration forms with live previews and response tracking.',
          'Integrated Razorpay for secure payment collection and verification.',
          'Developed a responsive dashboard for organizers and participants.',
        ],
      },
    ],
    achievements: [
      'Mercuria Hackathon India 2024 Finalist (Blockchain + AI prototype)',
      'Hacktoberfest 2024 contributor (4 open-source PRs merged)',
    ],
    targetRoles: [
      'Full Stack Developer',
      'Frontend Engineer',
      'Next.js Developer',
      'React Developer',
      'Software Engineer',
      'Senior Fullstack Engineer',
    ],
    targetLocations: ['Bengaluru, Karnataka, India', 'Remote', 'India'],
    preferredWorkModes: ['REMOTE', 'HYBRID', 'ONSITE'],
    minSalary: 1200000,
    maxSalary: 3500000,
    employmentTypes: ['Full-time', 'Contract'],
    targetTech: ['Next.js', 'React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Tailwind CSS'],
    targetIndustries: ['Software Development', 'Technology, Information and Internet', 'Fintech', 'SaaS'],
    excludedCompanies: [],
    keywords: ['Full Stack', 'Next.js', 'React', 'TypeScript', 'Node.js', 'PostgreSQL'],
    avoidKeywords: ['PHP', 'WordPress', 'Legacy C++'],
  };

  await prisma.userProfile.upsert({
    where: { userId: user.id },
    update: verifiedProfile,
    create: {
      userId: user.id,
      ...verifiedProfile,
    },
  });
  console.log('✅ UserProfile synced.');

  // 3. Automation Settings
  await prisma.automationSetting.upsert({
    where: { userId: user.id },
    update: {
      autoJobAnalysis: true,
      autoMatching: true,
      autoApply: false,
      autoColdEmail: false,
      requireApproval: true,
      minMatchScoreToApply: 75,
    },
    create: {
      userId: user.id,
      autoJobAnalysis: true,
      autoMatching: true,
      autoApply: false,
      autoColdEmail: false,
      requireApproval: true,
      minMatchScoreToApply: 75,
    },
  });
  console.log('⚙️ Automation settings initialized.');

  // 4. Create Default Resume
  const resumeRawText = `MUHAMMED SAFWAN
Bengaluru, Karnataka, India - +91 9620525547 – mesafwan07@gmail.com
GitHub ⋄ LinkedIn ⋄ Portfolio

PROFESSIONAL SUMMARY
Full Stack Developer with hands-on experience building and shipping production web application using Next.js,
TypeScript, Node.js and PostgreSQL. Skilled in payment integration, authentication systems, and CI/CD deployment.
Proven ability to independently design, develop, and manage multi-application platforms from concept to launch.

EXPERIENCE
Freelance Full Stack Developer, Projextly October 2025 – Present
Remote
• Built and maintained a commercial platform providing free and paid college projects for students.
• Developed and managed three applications: User Website, Admin Dashboard, and Documentation Portal.
• Implemented Razorpay payment integration and centralized project management workflows.
• Used Next.js, TypeScript, Prisma, PostgreSQL, and Turborepo for scalable development.

Full Stack Developer Intern, Supperb July 2025 – September 2025
Remote
• Developed and maintained production-ready web applications using Next.js, TypeScript, and Node.js.
• Implemented secure authentication and authorization using email/password and OAuth.
• Deployed applications on Vercel with CI/CD pipelines for automated releases.

PROJECTS
Playform - Player Registration and Match Management Platform
Next.js, TypeScript, Prisma, PostgreSQL, Razorpay, Tailwind CSS
• Built a full-stack platform for player registration and tournament management.
• Created dynamic registration forms with live previews and response tracking.
• Integrated Razorpay for secure payment collection and verification.
• Developed a responsive dashboard for organizers and participants.

SKILLS
Languages: JavaScript, TypeScript, Python
Frontend: React.js, Next.js, Tailwind CSS, ShadCN, Redux, Context API
Backend: Node.js, Express.js, REST APIs, WebSockets
Databases: MongoDB, PostgreSQL, Redis, Prisma, Drizzle ORM, Supabase, Firebase
Cloud & DevOps: Vercel, AWS, Docker, GitHub Actions, CI/CD
Testing & Tools: Jest, Playwright, Postman, Git
Soft Skills: Problem-solving, Communication, Teamwork, Time Management

CERTIFICATIONS & ACHIEVEMENTS
1. Mercuria Hackathon India 2024: Built a Blockchain + AI full-stack prototype in a team.
2. Hacktoberfest 2024: 4 merged open-source pull requests.

EDUCATION
Mangalore University 2022 – 2025
Bachelor of Commerce in Computer Applications`;

  const existingResume = await prisma.resume.findFirst({
    where: { userId: user.id, isDefault: true },
  });

  let defaultResumeId;
  if (!existingResume) {
    const resume = await prisma.resume.create({
      data: {
        userId: user.id,
        name: 'Full Stack Developer Resume',
        fileName: 'muhammed_safwan_resume.pdf',
        fileSize: 90608,
        mimeType: 'application/pdf',
        filePath: '/data/resumes/muhammed_safwan_resume.pdf',
        rawText: resumeRawText,
        isDefault: true,
        targetRoleCategory: 'Full Stack Developer',
        parsedData: {
          skills: verifiedProfile.skills,
          experienceYears: 2,
          education: 'Bachelor of Commerce in Computer Applications',
        },
      },
    });
    defaultResumeId = resume.id;
    console.log(`📄 Created primary resume: ${resume.name}`);
  } else {
    defaultResumeId = existingResume.id;
  }

  // 5. Load and seed all 100 Scraped Jobs
  const rawJobsPath = path.join(__dirname, '..', 'data', 'linkedin_scraped_jobs.json');
  if (fs.existsSync(rawJobsPath)) {
    const rawJobs = JSON.parse(fs.readFileSync(rawJobsPath, 'utf-8'));
    console.log(`📦 Found ${rawJobs.length} scraped jobs in ${rawJobsPath}`);

    let insertedCount = 0;
    for (const j of rawJobs) {
      // Parse postedAt date safely
      let parsedDate = null;
      if (j.postedAt) {
        try {
          parsedDate = new Date(j.postedAt);
        } catch (_) {}
      }

      await prisma.job.upsert({
        where: { id: String(j.id) },
        update: {
          trackingId: j.trackingId || null,
          refId: j.refId || null,
          link: j.link || '',
          title: j.title || '',
          companyName: j.companyName || '',
          companyLinkedinUrl: j.companyLinkedinUrl || null,
          companyLogo: j.companyLogo || null,
          location: j.location || '',
          postedAt: parsedDate,
          benefits: j.benefits || [],
          descriptionHtml: j.descriptionHtml || '',
          descriptionText: j.descriptionText || '',
          applicantsCount: j.applicantsCount ? String(j.applicantsCount) : null,
          applyUrl: j.applyUrl || null,
          salary: j.salary || null,
          seniorityLevel: j.seniorityLevel || null,
          employmentType: j.employmentType || null,
          jobFunction: j.jobFunction || null,
          industries: j.industries || null,
          inputUrl: j.inputUrl || null,
          companyAddress: j.companyAddress || null,
          companyWebsite: j.companyWebsite || null,
          companySlogan: j.companySlogan || null,
          companyDescription: j.companyDescription || null,
          companyEmployeesCount: j.companyEmployeesCount ? parseInt(j.companyEmployeesCount, 10) : null,
          jobPosterName: j.jobPosterName || null,
          jobPosterTitle: j.jobPosterTitle || null,
          jobPosterPhoto: j.jobPosterPhoto || null,
          jobPosterProfileUrl: j.jobPosterProfileUrl || null,
          rawData: j, // 100% exact original source preservation
        },
        create: {
          id: String(j.id),
          trackingId: j.trackingId || null,
          refId: j.refId || null,
          link: j.link || '',
          title: j.title || '',
          companyName: j.companyName || '',
          companyLinkedinUrl: j.companyLinkedinUrl || null,
          companyLogo: j.companyLogo || null,
          location: j.location || '',
          postedAt: parsedDate,
          benefits: j.benefits || [],
          descriptionHtml: j.descriptionHtml || '',
          descriptionText: j.descriptionText || '',
          applicantsCount: j.applicantsCount ? String(j.applicantsCount) : null,
          applyUrl: j.applyUrl || null,
          salary: j.salary || null,
          seniorityLevel: j.seniorityLevel || null,
          employmentType: j.employmentType || null,
          jobFunction: j.jobFunction || null,
          industries: j.industries || null,
          inputUrl: j.inputUrl || null,
          companyAddress: j.companyAddress || null,
          companyWebsite: j.companyWebsite || null,
          companySlogan: j.companySlogan || null,
          companyDescription: j.companyDescription || null,
          companyEmployeesCount: j.companyEmployeesCount ? parseInt(j.companyEmployeesCount, 10) : null,
          jobPosterName: j.jobPosterName || null,
          jobPosterTitle: j.jobPosterTitle || null,
          jobPosterPhoto: j.jobPosterPhoto || null,
          jobPosterProfileUrl: j.jobPosterProfileUrl || null,
          rawData: j, // 100% exact original source preservation
        },
      });
      insertedCount++;
    }
    console.log(`✅ Successfully seeded ${insertedCount} jobs.`);

    // 6. Record JobImport entry
    await prisma.jobImport.create({
      data: {
        userId: user.id,
        filename: 'linkedin_scraped_jobs.json',
        totalJobs: rawJobs.length,
        importedJobs: insertedCount,
        duplicateJobs: 0,
        failedJobs: 0,
        status: 'COMPLETED',
      },
    });
    console.log('📊 JobImport history recorded.');
  }

  // 7. Seed Sample Applications to showcase the tracking lifecycle
  // Take 5 sample jobs and create sample application tracker entries with distinct statuses
  const sampleJobs = await prisma.job.findMany({ take: 6 });
  const statuses = ['APPLIED', 'INTERVIEW', 'MANUAL_REQUIRED', 'READY', 'SAVED', 'OFFER'];
  const methods = ['AUTOMATIC', 'MANUAL', 'MANUAL', 'AUTOMATIC', 'MANUAL', 'AUTOMATIC'];

  for (let i = 0; i < sampleJobs.length; i++) {
    const job = sampleJobs[i];
    await prisma.application.upsert({
      where: {
        jobId_userId: {
          jobId: job.id,
          userId: user.id,
        },
      },
      update: {},
      create: {
        jobId: job.id,
        userId: user.id,
        resumeId: defaultResumeId,
        applicationMethod: methods[i],
        status: statuses[i],
        appliedAt: ['APPLIED', 'INTERVIEW', 'OFFER'].includes(statuses[i]) ? new Date() : null,
        applicationUrl: job.applyUrl || job.link,
        coverLetter: `Dear Hiring Team at ${job.companyName},\n\nI am writing to express my strong enthusiasm for the ${job.title} role. With hands-on experience building production full-stack web applications with Next.js, React, TypeScript, Node.js, and PostgreSQL, I have architected high-performance platforms like Playform and Projextly with end-to-end payment integration and automated CI/CD.\n\nI look forward to discussing how my background and verified engineering skills can contribute to ${job.companyName}.\n\nSincerely,\nMuhammed Safwan`,
        notes: `Application managed via JobPilot AI on ${new Date().toLocaleDateString()}`,
        checklist: {
          resumeSelected: true,
          resumeUploaded: ['APPLIED', 'INTERVIEW', 'OFFER'].includes(statuses[i]),
          coverLetterGenerated: true,
          questionsAnalyzed: true,
          submitted: ['APPLIED', 'INTERVIEW', 'OFFER'].includes(statuses[i]),
          confirmed: ['INTERVIEW', 'OFFER'].includes(statuses[i]),
        },
      },
    });
  }
  console.log('📌 Sample applications created for tracker testing.');

  // 8. Seed Recruiter Cold Emails
  const jobsWithPoster = await prisma.job.findMany({
    where: { jobPosterName: { not: null } },
    take: 3,
  });

  for (const job of jobsWithPoster) {
    await prisma.coldEmail.create({
      data: {
        userId: user.id,
        jobId: job.id,
        companyName: job.companyName,
        recipientName: job.jobPosterName,
        recipientTitle: job.jobPosterTitle,
        recipientEmail: `${job.jobPosterName.toLowerCase().replace(/[^a-z]/g, '.')}@${job.companyName.toLowerCase().replace(/[^a-z]/g, '')}.com`,
        subject: `Regarding ${job.title} opportunity at ${job.companyName} - Muhammed Safwan`,
        body: `Hi ${job.jobPosterName},\n\nI came across the ${job.title} opportunity at ${job.companyName} and was very impressed by your team's mission.\n\nI am a Full Stack Developer with practical experience in Next.js, TypeScript, React, Node.js, and PostgreSQL, having built and launched platforms with payment integration and CI/CD pipelines.\n\nGiven my background in high-velocity full-stack delivery and clean architecture, I would welcome the opportunity to connect for a quick 10-minute chat regarding how I can bring immediate value to the team.\n\nPortfolio: https://www.muhammadsafwan.com\nGitHub: https://github.com/safwan\nLinkedIn: https://linkedin.com/in/muhammed-safwan\n\nBest regards,\nMuhammed Safwan\n+91 9620525547`,
        status: 'DRAFT',
      },
    });
  }
  console.log('✉️ Sample cold emails prepared.');

  console.log('✨ Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
