const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  await prisma.userProfile.updateMany({
    data: {
      githubUrl: 'https://github.com/mesafwan',
      linkedinUrl: 'https://linkedin.com/in/muhammed-safwan',
      twitterUrl: 'https://x.com/mesafwan',
      portfolioUrl: 'https://www.muhammadsafwan.com',
      socialLinks: {
        x: 'https://x.com/mesafwan',
        github: 'https://github.com/mesafwan',
        linkedin: 'https://linkedin.com/in/muhammed-safwan',
        portfolio: 'https://www.muhammadsafwan.com',
        leetcode: 'https://leetcode.com/safwan'
      }
    }
  });
  console.log('✅ User social profiles updated in PostgreSQL database!');
}

run()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
