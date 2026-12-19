'use client';

import React, { useState } from 'react';
import {
  Puzzle,
  CheckCircle2,
  Copy,
  Check,
  ExternalLink,
  Sparkles,
  Zap,
  ShieldCheck,
  ArrowRight,
  Terminal,
} from 'lucide-react';

export default function ExtensionPage() {
  const [copiedPath, setCopiedPath] = useState(false);
  const extensionPath = 'c:\\Users\\amrin\\Desktop\\job-apply\\extension';

  // State for interactive test form
  const [testForm, setTestForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    location: '',
    linkedinUrl: '',
    githubUrl: '',
    portfolioUrl: '',
    currentRole: '',
    currentCompany: '',
    experienceYears: '',
    noticePeriod: '',
    questionAnswer: '',
  });

  const handleCopyPath = () => {
    navigator.clipboard.writeText(extensionPath);
    setCopiedPath(true);
    setTimeout(() => setCopiedPath(false), 2000);
  };

  const handleResetTestForm = () => {
    setTestForm({
      fullName: '',
      email: '',
      phone: '',
      location: '',
      linkedinUrl: '',
      githubUrl: '',
      portfolioUrl: '',
      currentRole: '',
      currentCompany: '',
      experienceYears: '',
      noticePeriod: '',
      questionAnswer: '',
    });
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-10">
      {/* Hero Header */}
      <div className="glass-panel p-8 rounded-2xl border border-neutral-800 bg-neutral-950 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-md bg-neutral-900 border border-neutral-800 px-2.5 py-1 text-xs font-semibold text-white">
              <Puzzle className="h-3.5 w-3.5" />
              <span>Manifest V3 Chrome Extension</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              JobPilot 1-Click Application Copilot
            </h1>
            <p className="text-xs sm:text-sm text-neutral-400 max-w-2xl leading-relaxed">
              Eliminate repetitive form filling. Apply to jobs on LinkedIn, Greenhouse, Lever, Ashby, Workday, and Indeed in seconds with 1-click autofill and AI-generated screening answers.
            </p>
          </div>

          <div className="flex flex-col gap-2 w-full sm:w-auto">
            <button
              onClick={handleCopyPath}
              className="flex items-center justify-center gap-2 rounded-lg bg-white px-4 py-2.5 text-xs font-bold text-black hover:bg-neutral-200 transition"
            >
              {copiedPath ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedPath ? 'Path Copied!' : 'Copy Extension Path'}</span>
            </button>
          </div>
        </div>

        {/* Feature Badges */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-neutral-900">
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-neutral-900/60 border border-neutral-800/80">
            <Zap className="h-4 w-4 text-white shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold text-white">1-Click AutoFill</h4>
              <p className="text-[11px] text-neutral-400 mt-0.5">
                Automatically injects candidate details into forms across all portals.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-neutral-900/60 border border-neutral-800/80">
            <Sparkles className="h-4 w-4 text-white shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold text-white">Inline AI Answer Solver</h4>
              <p className="text-[11px] text-neutral-400 mt-0.5">
                Solves custom questions directly inside application textareas.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-neutral-900/60 border border-neutral-800/80">
            <ShieldCheck className="h-4 w-4 text-white shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold text-white">1-Click Job Importer</h4>
              <p className="text-[11px] text-neutral-400 mt-0.5">
                Save and calculate instant fit scores from any active tab into JobPilot.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 3-Step Installation Guide */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Terminal className="h-4 w-4 text-neutral-400" />
          <span>Quick 3-Step Setup in Chrome / Brave / Edge</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Step 1 */}
          <div className="glass-panel p-5 rounded-xl border border-neutral-800 bg-neutral-950 space-y-3">
            <div className="flex items-center justify-between">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-black text-xs font-bold">1</span>
              <span className="text-[11px] text-neutral-500 font-mono">chrome://extensions</span>
            </div>
            <h3 className="text-sm font-bold text-white">Open Extension Manager</h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              In your browser address bar, navigate to <code className="text-white font-mono bg-neutral-900 px-1 py-0.5 rounded">chrome://extensions</code> (or <code className="text-white font-mono bg-neutral-900 px-1 py-0.5 rounded">brave://extensions</code> / <code className="text-white font-mono bg-neutral-900 px-1 py-0.5 rounded">edge://extensions</code>).
            </p>
          </div>

          {/* Step 2 */}
          <div className="glass-panel p-5 rounded-xl border border-neutral-800 bg-neutral-950 space-y-3">
            <div className="flex items-center justify-between">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-black text-xs font-bold">2</span>
              <span className="text-[11px] text-neutral-500 font-mono">Developer mode</span>
            </div>
            <h3 className="text-sm font-bold text-white">Enable Developer Mode</h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Toggle the switch labeled <strong>&ldquo;Developer mode&rdquo;</strong> in the top-right corner of the Extensions page.
            </p>
          </div>

          {/* Step 3 */}
          <div className="glass-panel p-5 rounded-xl border border-neutral-800 bg-neutral-950 space-y-3">
            <div className="flex items-center justify-between">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-black text-xs font-bold">3</span>
              <span className="text-[11px] text-neutral-500 font-mono">Load unpacked</span>
            </div>
            <h3 className="text-sm font-bold text-white">Load Unpacked Folder</h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Click <strong>&ldquo;Load unpacked&rdquo;</strong> in top-left, select the folder below, and pin the JobPilot icon:
            </p>
            <div className="p-2.5 rounded-lg bg-black border border-neutral-800 text-[11px] font-mono text-neutral-300 break-all select-all flex items-center justify-between">
              <span>{extensionPath}</span>
              <button onClick={handleCopyPath} className="text-neutral-400 hover:text-white shrink-0 ml-2">
                <Copy className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive In-Browser Test Playground */}
      <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-neutral-800 bg-neutral-950 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-neutral-900 pb-4">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Zap className="h-4 w-4 text-white" />
              <span>Interactive Test Application Form</span>
            </h2>
            <p className="text-xs text-neutral-400 mt-0.5">
              Test the extension right here! Click the floating &ldquo;JobPilot&rdquo; pill at bottom right, or click &ldquo;1-Click AutoFill Form&rdquo;.
            </p>
          </div>

          <button
            onClick={handleResetTestForm}
            className="rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-1.5 text-xs font-medium text-neutral-300 hover:text-white hover:bg-neutral-800 transition"
          >
            Clear Fields
          </button>
        </div>

        {/* Mock Application Form */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-neutral-400 mb-1">Full Name</label>
            <input
              type="text"
              name="full_name"
              placeholder="e.g. Muhammed Safwan"
              value={testForm.fullName}
              onChange={(e) => setTestForm({ ...testForm, fullName: e.target.value })}
              className="w-full rounded-lg border border-neutral-800 bg-black px-3 py-2 text-xs text-white focus:border-neutral-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-400 mb-1">Email Address</label>
            <input
              type="email"
              name="email"
              placeholder="e.g. mesafwan07@gmail.com"
              value={testForm.email}
              onChange={(e) => setTestForm({ ...testForm, email: e.target.value })}
              className="w-full rounded-lg border border-neutral-800 bg-black px-3 py-2 text-xs text-white focus:border-neutral-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-400 mb-1">Phone Number</label>
            <input
              type="tel"
              name="phone"
              placeholder="+91 9620525547"
              value={testForm.phone}
              onChange={(e) => setTestForm({ ...testForm, phone: e.target.value })}
              className="w-full rounded-lg border border-neutral-800 bg-black px-3 py-2 text-xs text-white focus:border-neutral-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-400 mb-1">Current Location / City</label>
            <input
              type="text"
              name="location"
              placeholder="Bengaluru, Karnataka, India"
              value={testForm.location}
              onChange={(e) => setTestForm({ ...testForm, location: e.target.value })}
              className="w-full rounded-lg border border-neutral-800 bg-black px-3 py-2 text-xs text-white focus:border-neutral-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-400 mb-1">LinkedIn Profile URL</label>
            <input
              type="url"
              name="linkedin"
              placeholder="https://linkedin.com/in/..."
              value={testForm.linkedinUrl}
              onChange={(e) => setTestForm({ ...testForm, linkedinUrl: e.target.value })}
              className="w-full rounded-lg border border-neutral-800 bg-black px-3 py-2 text-xs text-white focus:border-neutral-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-400 mb-1">GitHub Profile URL</label>
            <input
              type="url"
              name="github"
              placeholder="https://github.com/..."
              value={testForm.githubUrl}
              onChange={(e) => setTestForm({ ...testForm, githubUrl: e.target.value })}
              className="w-full rounded-lg border border-neutral-800 bg-black px-3 py-2 text-xs text-white focus:border-neutral-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-400 mb-1">Portfolio / Website URL</label>
            <input
              type="url"
              name="portfolio"
              placeholder="https://safwan.dev"
              value={testForm.portfolioUrl}
              onChange={(e) => setTestForm({ ...testForm, portfolioUrl: e.target.value })}
              className="w-full rounded-lg border border-neutral-800 bg-black px-3 py-2 text-xs text-white focus:border-neutral-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-400 mb-1">Total Years of Experience</label>
            <input
              type="text"
              name="years_of_experience"
              placeholder="2"
              value={testForm.experienceYears}
              onChange={(e) => setTestForm({ ...testForm, experienceYears: e.target.value })}
              className="w-full rounded-lg border border-neutral-800 bg-black px-3 py-2 text-xs text-white focus:border-neutral-500 focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-neutral-400 mb-1">
              Custom Screening Question: &ldquo;Why are you a great fit for this Full Stack Engineer role?&rdquo;
            </label>
            <textarea
              rows={4}
              placeholder="Click the '⚡ AI Answer' badge above or use the extension to generate an answer..."
              value={testForm.questionAnswer}
              onChange={(e) => setTestForm({ ...testForm, questionAnswer: e.target.value })}
              className="w-full rounded-lg border border-neutral-800 bg-black px-3 py-2.5 text-xs text-white focus:border-neutral-500 focus:outline-none leading-relaxed"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
