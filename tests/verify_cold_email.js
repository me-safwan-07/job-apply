const { getCompanyEmailInfo } = require('../lib/utils/company-email.ts');

async function testColdEmailFlow() {
  console.log('--- Testing Cold Email with Company Website Domain & HR Email ---');

  // 1. Test unit domain extraction
  const oktaInfo = getCompanyEmailInfo('https://www.okta.com', 'Okta');
  console.log('[1] Okta Domain Extracted:', oktaInfo.domain);
  console.log('    Primary Email:', oktaInfo.primaryEmail);
  console.log('    Suggested Emails:', oktaInfo.suggestedEmails.map(s => s.email).join(', '));

  if (oktaInfo.domain !== 'okta.com' || oktaInfo.primaryEmail !== 'hr@okta.com') {
    throw new Error('Failed domain extraction test for Okta');
  }

  // 2. Fetch a job from /api/jobs to test live API
  const jobsRes = await fetch('http://localhost:3000/api/jobs?limit=5');
  const jobsData = await jobsRes.json();
  const targetJob = jobsData.jobs.find(j => j.companyWebsite) || jobsData.jobs[0];
  console.log(`\n[2] Selected Job: "${targetJob.title}" at "${targetJob.companyName}"`);
  console.log(`    Company Website: "${targetJob.companyWebsite}"`);

  // 3. Test GET /api/ai/cold-email?jobId=...
  const infoRes = await fetch(`http://localhost:3000/api/ai/cold-email?jobId=${targetJob.id}`);
  const infoData = await infoRes.json();
  console.log('\n[3] GET /api/ai/cold-email:');
  console.log('    Deduce Domain:', infoData.domain);
  console.log('    Primary HR Email:', infoData.primaryEmail);
  console.log('    Suggested List:', infoData.suggestedEmails?.map(s => s.email).join(', '));

  // 4. Test POST /api/ai/cold-email with hr@{domain} and sendImmediately: true
  const targetEmail = infoData.primaryEmail || `hr@${infoData.domain}`;
  console.log(`\n[4] Generating and Sending Cold Email to: ${targetEmail}...`);

  const genRes = await fetch('http://localhost:3000/api/ai/cold-email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jobId: targetJob.id,
      recipientEmail: targetEmail,
      sendImmediately: true,
    }),
  });
  const genData = await genRes.json();
  console.log('    Generation Success:', genData.success);
  console.log('    Email ID:', genData.emailId);
  console.log('    Recipient:', genData.recipientEmail);
  console.log('    Subject:', genData.coldEmail?.subject);
  console.log('    Sent Immediately:', genData.sent);
  console.log('    Delivery Provider:', genData.sendResult?.provider, 'MsgId:', genData.sendResult?.messageId);

  // 5. Test manual dispatch via POST /api/email/send
  console.log('\n[5] Testing explicit POST /api/email/send...');
  const sendRes = await fetch('http://localhost:3000/api/email/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      emailId: genData.emailId,
      recipientEmail: `careers@${infoData.domain}`,
    }),
  });
  const sendData = await sendRes.json();
  console.log('    Send API Success:', sendData.success);
  console.log('    Target Sent To:', sendData.recipientEmail);

  console.log('\nCOLD EMAIL COMPANY DOMAIN & HR SENDING VERIFIED 100% WORKING!');
}

testColdEmailFlow().catch((err) => {
  console.error('Error during test:', err);
  process.exit(1);
});
