# JobPilot Copilot — Chrome Extension (Manifest V3)

A high-performance Chrome extension companion for the JobPilot platform that makes applying to jobs across **LinkedIn, Greenhouse, Lever, Ashby, Workday, and Indeed** effortless.

---

## Features

1. **⚡ 1-Click Form AutoFill**:
   - Injects candidate contact info, verified social links, experience, and custom field values directly into job application forms.
   - Triggers synthetic input and change events for reactive form compatibility (React, Vue, Angular).

2. **⚡ Inline AI Screening Answer Solver**:
   - Automatically detects open questions and textareas (e.g. *"Why do you want to work here?"*, *"Describe a challenging bug you fixed"*).
   - Adds an **`⚡ AI Answer`** badge directly above or below the textarea.
   - Calls the local JobPilot Gemini AI backend (`http://localhost:3000/api/extension/answer`) and populates customized, grounded answers in seconds.

3. **⚡ 1-Click Job Importer & Match Scorer**:
   - Extracts job title, company name, location, and description from any active job board tab.
   - Saves it directly to your PostgreSQL database via `http://localhost:3000/api/extension/save-job` and calculates an instant fit score against your verified resume.

4. **⚡ Floating In-Page Copilot Dock**:
   - Unobtrusive minimal black & white pill docked at the bottom-right corner of supported job portals.
   - Expands into a slide-out drawer with quick-copy buttons for Email, Phone, LinkedIn, GitHub, and Portfolio.

---

## Installation Guide (30 Seconds)

1. Open your browser and navigate to:
   - Chrome: `chrome://extensions`
   - Brave: `brave://extensions`
   - Edge: `edge://extensions`
2. Enable **"Developer mode"** (toggle in the top-right corner).
3. Click **"Load unpacked"** (top-left).
4. Select the directory:
   ```
   c:\Users\amrin\Desktop\job-apply\extension
   ```
5. Pin the **JobPilot** icon to your browser toolbar!

---

## Live Testing

Once loaded:
1. Open the JobPilot web app at `http://localhost:3000/extension`.
2. Test the 1-Click Autofill and AI question answering on the interactive test form.
3. Open any job posting on LinkedIn, Greenhouse, or Lever to apply effortlessly!
