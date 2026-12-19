# JobPilot AI — Production-Ready AI Job Application Platform

JobPilot AI is an enterprise-grade, full-stack career acceleration platform built using **Next.js (App Router)**, **TypeScript**, **PostgreSQL**, **Prisma ORM**, **Tailwind CSS**, and **Google Gemini API**, with **Playwright automation** and strict truth-grounding guardrails.

---

## 🚀 Key Features

### 1. Ingestion of Scraped LinkedIn Datasets
- Preserves **100% of the raw scraped JSON data structure** verbatim in `Job.rawData` without mutation.
- Stores and indexes 30 normalized fields (`id`, `title`, `companyName`, `location`, `postedAt`, `salary`, `applyUrl`, `companyAddress`, `jobPosterName`, etc.) for fast filtering and search.
- Pre-seeded with **100 scraped tech positions** (Okta, TCS, Geektrust, Conduent, OpenText, Baxter, PwC, IBM, etc.).

### 2. Multi-Dimensional Gemini Matching Engine
- Multi-vector scoring model:
  - **Skill Match** (40%)
  - **Experience Match** (25%)
  - **Location Match** (15%)
  - **Role Match** (15%)
  - **Education Match** (5%)
- Objective status indicators: `STRONG_MATCH`, `POSSIBLE_MATCH`, `WEAK_MATCH`, `NOT_ELIGIBLE`, `NEEDS_REVIEW`.
- Accurately identifies experience gaps without hallucinating.

### 3. Strict Truth Verification Guardrail
- The AI Application Answer Generator and Cover Letter Generator **only reference verified user data** from Muhammed Safwan's resume and profile (e.g. Playform, Projextly, Supperb).
- Never fabricates unverified experience, companies, or tools.
- Questions regarding legal authorization, visa sponsorship, or security clearances automatically pause and request human input (`needsUserInput: true`).

### 4. Automation Safety Circuit Breakers
- **Duplicate Protection**: Unique composite constraint on `(jobId, userId)` prevents duplicate submissions.
- **Empty `applyUrl` Safety**: When `applyUrl = ""` (common for on-platform LinkedIn listings), automation pauses safely with clear messaging: *"Application URL unavailable on external ATS — Open LinkedIn Job"*, shifting to Manual Mode.
- **Circuit Breakers**: Playwright runner immediately pauses upon detecting CAPTCHA, candidate portal login walls, or MFA requirements.
- **Pre-Flight Review**: Human approval is required by default before submitting any application.

### 5. Recruiter Cold Outreach Engine
- Identifies verified recruiters and hiring managers from job listings (13% of dataset).
- Dynamically generates concise, personalized cold emails (<150 words) with clear calls-to-action.
- Truthful recipient handling: never invents an email address.
- Supports SMTP and Resend providers with sandbox simulation mode.

---

## 🛠️ Technology Stack
- **Framework**: Next.js 16 (App Router) & React 19
- **Language**: TypeScript
- **Database**: PostgreSQL 17 via Prisma ORM
- **Styling**: Tailwind CSS & Glassmorphic SaaS Design
- **AI Engine**: Google Gemini API (`@google/genai`) with offline deterministic fallback engine
- **Browser Automation**: Playwright
- **Email Delivery**: Nodemailer & Resend API with sandbox test verification

---

## 📁 Project Architecture
```text
├── app/
│   ├── page.tsx                     # Modern Landing Page
│   ├── login/                       # Authentication Page
│   ├── dashboard/                   # Executive SaaS Dashboard & Funnel KPIs
│   ├── jobs/                        # Job Discovery Hub
│   │   └── [id]/                    # Job Specs (Left) & AI Match Panel (Right)
│   ├── applications/                # Application Lifecycle Tracker
│   │   └── [id]/                    # Pre-Flight Review & Manual Mode Toolkit
│   ├── emails/                      # Recruiter Cold Outreach Console
│   │   └── [id]/                    # Single Draft Editor & Sender
│   ├── resume/                      # Role-Specific Resume Manager
│   ├── profile/                     # Candidate Profile (Grounded Truth Source)
│   ├── imports/                     # Apify JSON Uploader & Import History
│   ├── analytics/                   # Conversion Funnel & Tech Demand Charts
│   ├── settings/                    # AI, Email, & Automation Configuration
│   └── admin/                       # Health Monitoring, Token Usage & Logs
├── lib/
│   ├── prisma.ts                    # Prisma Client Singleton
│   ├── auth.ts                      # Session & Password Validation
│   ├── ai/                          # Gemini AI Abstraction
│   │   ├── gemini.ts                # Gemini Client with Caching & Rate-Limit Safeguard
│   │   ├── job-analysis.ts          # Job Extraction & Categorization
│   │   ├── job-matching.ts          # Multi-Dimensional Scoring
│   │   ├── application-answer.ts    # Truth-Verified Answers
│   │   ├── cold-email.ts            # Dynamic Recruiter Outreach
│   │   └── resume-analysis.ts       # Tailored Cover Letters
│   ├── application/                 # Automation & Safety Layer
│   │   ├── application-engine.ts    # Manual vs Automatic Orchestrator
│   │   ├── adapters/                # Greenhouse, Lever, Workday, Ashby, Generic
│   │   └── playwright/              # Browser Automation Runner
│   ├── email/                       # Nodemailer & Resend Delivery Services
│   └── queue/                       # PostgreSQL-Backed Background Task Queue
├── prisma/
│   └── schema.prisma                # Relational Database Schema
├── data/
│   ├── linkedin_scraped_jobs.json   # 100 Scraped LinkedIn Jobs (Source of Truth)
│   └── resumes/                     # Muhammed Safwan Resume PDF
└── tests/
    └── platform.test.js             # Automated Unit & Integration Test Suite
```

---

## 🚦 Getting Started

### 1. Database Synchronization
```bash
npx prisma db push
```

### 2. Seed Data & Jobs
```bash
node scripts/seed.js
```

### 3. Run Test Suite
```bash
node tests/platform.test.js
```

### 4. Start Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to access the platform.
