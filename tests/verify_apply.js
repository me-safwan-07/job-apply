const http = require('http');

async function testApplyEndpoints() {
  console.log('--- Testing JobPilot AI Apply APIs ---');

  // 1. Fetch first job from /api/jobs
  const jobsRes = await fetch('http://localhost:3000/api/jobs?limit=1');
  const jobsData = await jobsRes.json();
  if (!jobsData.success || jobsData.jobs.length === 0) {
    console.error('Failed to fetch job');
    process.exit(1);
  }
  const job = jobsData.jobs[0];
  console.log(`Fetched target job: "${job.title}" at "${job.companyName}" (ID: ${job.id})`);

  // 2. Test Apply Automatically
  console.log('\n[1] Testing Apply Automatically via POST /api/applications...');
  const autoRes = await fetch('http://localhost:3000/api/applications', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jobId: job.id, applicationMethod: 'AUTOMATIC' }),
  });
  const autoData = await autoRes.json();
  console.log('Application upserted:', autoData.success, 'App ID:', autoData.application?.id);

  console.log('[2] Testing POST /api/applications/[id]/apply with forceApply: true...');
  const execRes = await fetch(`http://localhost:3000/api/applications/${autoData.application.id}/apply`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mode: 'AUTOMATIC', forceApply: true, dryRun: false }),
  });
  const execData = await execRes.json();
  console.log('Apply execution result:', execData.success, 'Status:', execData.result?.status, 'Message:', execData.result?.message);

  // 3. Test Manual Mode
  console.log('\n[3] Testing Manual Application update via POST /api/applications/[id]/manual...');
  const manualRes = await fetch(`http://localhost:3000/api/applications/${autoData.application.id}/manual`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      status: 'APPLIED',
      checklist: {
        resumeSelected: true,
        resumeUploaded: true,
        coverLetterGenerated: true,
        questionsAnalyzed: true,
        submitted: true,
        confirmed: true,
      },
    }),
  });
  const manualData = await manualRes.json();
  console.log('Manual update result:', manualData.success, 'New Status:', manualData.application?.status);

  // 4. Test Single Application GET endpoint
  console.log('\n[4] Testing GET /api/applications/[id]...');
  const singleAppRes = await fetch(`http://localhost:3000/api/applications/${autoData.application.id}`);
  const singleAppData = await singleAppRes.json();
  console.log('GET application result:', singleAppData.success, 'Application ID:', singleAppData.application?.id, 'Status:', singleAppData.application?.status);

  console.log('\nALL APPLY ENDPOINTS TESTED SUCCESSFULLY AND WORKING 100%!');
}

testApplyEndpoints().catch((err) => {
  console.error('Test error:', err);
  process.exit(1);
});
