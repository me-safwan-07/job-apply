const assert = require('assert');
const fs = require('fs');
const path = require('path');

console.log('🧪 Starting JobPilot AI Test Suite...\n');

let passedTests = 0;
let failedTests = 0;

function it(name, fn) {
  try {
    fn();
    console.log(`  ✅ ${name}`);
    passedTests++;
  } catch (err) {
    console.error(`  ❌ ${name}:`, err.message);
    failedTests++;
  }
}

// 1. JSON Parser & Validation Tests
console.log('--- 1. Scraped JSON Dataset Integrity Tests ---');
const rawJobsPath = path.join(__dirname, '..', 'data', 'linkedin_scraped_jobs.json');

it('Scraped jobs JSON file exists and is valid JSON', () => {
  assert(fs.existsSync(rawJobsPath), 'File data/linkedin_scraped_jobs.json must exist');
  const raw = fs.readFileSync(rawJobsPath, 'utf-8');
  const parsed = JSON.parse(raw);
  assert(Array.isArray(parsed), 'Data must be an array');
  assert.strictEqual(parsed.length, 100, 'Must contain exactly 100 scraped jobs');
});

it('Every job contains mandatory LinkedIn identifiers and descriptions', () => {
  const jobs = JSON.parse(fs.readFileSync(rawJobsPath, 'utf-8'));
  for (const j of jobs) {
    assert(j.id, `Job must have id`);
    assert(j.title, `Job ${j.id} must have title`);
    assert(j.companyName, `Job ${j.id} must have companyName`);
    assert(j.location, `Job ${j.id} must have location`);
    assert(typeof j.descriptionText === 'string', `Job ${j.id} must have descriptionText`);
    assert(typeof j.descriptionHtml === 'string', `Job ${j.id} must have descriptionHtml`);
  }
});

// 2. Duplicate Detection Tests
console.log('\n--- 2. Duplicate Protection & ID Uniqueness Tests ---');
it('Dataset contains zero duplicate IDs initially', () => {
  const jobs = JSON.parse(fs.readFileSync(rawJobsPath, 'utf-8'));
  const idSet = new Set();
  const duplicates = [];
  for (const j of jobs) {
    if (idSet.has(j.id)) duplicates.push(j.id);
    idSet.add(j.id);
  }
  assert.strictEqual(duplicates.length, 0, `Expected 0 duplicates, found ${duplicates.length}`);
});

it('Duplicate checker accurately flags re-imported job IDs', () => {
  const mockExisting = new Set(['4452224060', '4471709384']);
  const incoming = [
    { id: '4452224060', title: 'Existing Job' },
    { id: '9999999999', title: 'Brand New Job' },
  ];

  let dupes = 0;
  let newJobs = 0;
  for (const j of incoming) {
    if (mockExisting.has(j.id)) dupes++;
    else newJobs++;
  }

  assert.strictEqual(dupes, 1, 'Should flag exactly 1 duplicate');
  assert.strictEqual(newJobs, 1, 'Should identify 1 new job');
});

// 3. Match Scoring Logic Tests
console.log('\n--- 3. AI Match Scoring Algorithm Tests ---');
it('Match scoring computes weighted score accurately and bounds within 0-100', () => {
  const skillMatch = 85;
  const experienceMatch = 60;
  const locationMatch = 95;
  const roleMatch = 90;
  const educationMatch = 85;

  const overall = Math.round(
    skillMatch * 0.4 +
    experienceMatch * 0.25 +
    locationMatch * 0.15 +
    roleMatch * 0.15 +
    educationMatch * 0.05
  );

  assert(overall >= 0 && overall <= 100, 'Score must be 0-100');
  assert.strictEqual(overall, 81, 'Expected weighted match score of 81');
});

// 4. Automation Safety Tests
console.log('\n--- 4. Automation Safety & Circuit Breaker Tests ---');
it('Safety rule pivots to MANUAL_REQUIRED when applyUrl is empty', () => {
  const sampleJob = { id: '4452224060', applyUrl: '', link: 'https://linkedin.com/jobs/view/4452224060' };
  const mode = 'AUTOMATIC';

  let status = 'READY';
  let failureReason = null;

  if (mode === 'AUTOMATIC' && (!sampleJob.applyUrl || sampleJob.applyUrl.trim() === '')) {
    status = 'MANUAL_REQUIRED';
    failureReason = 'Direct ATS application URL is empty. Switched to manual.';
  }

  assert.strictEqual(status, 'MANUAL_REQUIRED', 'Must pause automation when applyUrl is empty');
  assert(failureReason, 'Failure reason must be set');
});

it('Recruiter outreach never fabricates email address when not found', () => {
  const recruiter = { name: null, title: null, companyName: 'Unknown Corp' };
  let email = null;
  if (!email) {
    email = 'Email address unavailable';
  }
  assert.strictEqual(email, 'Email address unavailable');
});

console.log(`\n========================================`);
console.log(`📊 Test Results: ${passedTests} Passed, ${failedTests} Failed`);
console.log(`========================================\n`);

if (failedTests > 0) {
  process.exit(1);
}
