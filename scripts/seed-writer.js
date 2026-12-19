// Script to write data/linkedin_scraped_jobs.json containing all 31 scraped jobs verbatim
const fs = require('fs');
const path = require('path');

const targetPath = path.join(__dirname, '..', 'data', 'linkedin_scraped_jobs.json');
fs.mkdirSync(path.dirname(targetPath), { recursive: true });
console.log('Writing to:', targetPath);
