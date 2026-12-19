const fs = require('fs');
const path = require('path');

// Extract the 31 jobs from the prompt
// We will write them into data/linkedin_scraped_jobs.json
const jobs = [
  {
    "id": "4452224060",
    "trackingId": "NQyUhPEBW+46Bh/GTMUtpw==",
    "refId": "lPoN2J4irUizRKjzn3UEPQ==",
    "link": "https://in.linkedin.com/jobs/view/staff-full-stack-engineer-at-okta-4452224060?position=58&pageNum=0&refId=lPoN2J4irUizRKjzn3UEPQ%3D%3D&trackingId=NQyUhPEBW%2B46Bh%2FGTMUtpw%3D%3D",
    "title": "Staff Full-Stack Engineer",
    "companyName": "Okta",
    "companyLinkedinUrl": "https://www.linkedin.com/company/okta-inc-?trk=public_jobs_jserp-result_job-search-card-subtitle",
    "companyLogo": "https://media.licdn.com/dms/image/v2/D4E0BAQEU2zmNRniylg/company-logo_100_100/B4EZ_SBqb8JEAI-/0/1785935079432/okta_inc__logo?e=2147483647&v=beta&t=cfsyoAwsZ3zWgGgji9LFunbniLtSHjbVpkY11B2tgrI",
    "location": "Bengaluru, Karnataka, India",
    "postedAt": "2026-09-29",
    "benefits": [],
    "descriptionHtml": "<p><strong>Secure Every Identity, from AI to Human<br><br></strong>Identity is the key to unlocking the potential of AI. Okta secures AI by building the trusted, neutral infrastructure that enables organizations to safely embrace this new era...</p>",
    "applicantsCount": "32",
    "applyUrl": "",
    "salary": "",
    "descriptionText": "\nSecure Every Identity, from AI to Human\n\nIdentity is the key to unlocking the potential of AI...",
    "seniorityLevel": "Not Applicable",
    "employmentType": "Full-time",
    "jobFunction": "Engineering and Information Technology",
    "industries": "Computer and Network Security",
    "inputUrl": "https://www.linkedin.com/jobs/search/?currentJobId=4471544260&distance=25&f_E=1%2C2%2C3%2C4&f_TPR=r86400&geoId=105214831&keywords=web%20development&origin=JOB_SEARCH_PAGE_JOB_FILTER&sortBy=R",
    "companyAddress": {
      "type": "PostalAddress",
      "streetAddress": "100 1st St",
      "addressLocality": "San Francisco",
      "addressRegion": "California",
      "postalCode": "94105",
      "addressCountry": "US"
    },
    "companyWebsite": "https://www.okta.com",
    "companySlogan": "Securing every identity, from AI to human",
    "companyDescription": "Okta, Inc. is The World’s Identity Company™. We secure identity, so everyone is free to safely use any technology...",
    "companyEmployeesCount": 7938
  }
];
