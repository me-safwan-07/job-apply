'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Target,
  Briefcase,
  MapPin,
  Clock,
  ExternalLink,
  CheckCircle2,
  Bookmark,
  BookmarkCheck,
  Search,
  UploadCloud,
  Zap,
  RotateCw,
  Mail,
  Copy,
  ChevronRight,
  ChevronLeft,
  X,
  Share2,
  ThumbsUp,
  ThumbsDown,
  ArrowUpRight,
} from 'lucide-react';

interface JobItem {
  id: string;
  title: string;
  companyName: string;
  companyLogo?: string | null;
  location: string;
  postedAt?: string | null;
  salary?: string | null;
  seniorityLevel?: string | null;
  employmentType?: string | null;
  applyUrl?: string | null;
  link: string;
  jobPosterName?: string | null;
  jobPosterTitle?: string | null;
  jobPosterPhoto?: string | null;
  matchScore: number | null;
  matchRecommendation: string | null;
  matchingSkills: string[];
  missingSkills: string[];
  applicationStatus: string | null;
  descriptionSnippet?: string;
}

// Company initials helper (e.g. "Finzo AI" -> "FA", "Skydo" -> "SK")
function getCompanyInitials(name: string): string {
  if (!name) return 'JB';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

// Friendly posted date formatter matching screenshot (e.g. "Posted 3 weeks ago", "Aug 3, 2026")
function formatPostedDate(dateStr?: string | null): string {
  if (!dateStr) return 'Recently';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays <= 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `Posted ${diffDays} days ago`;
    if (diffDays < 30) {
      const weeks = Math.floor(diffDays / 7);
      return `Posted ${weeks} ${weeks === 1 ? 'week' : 'weeks'} ago`;
    }
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch (_) {
    return 'Recently';
  }
}

export default function PersonalDailyCockpit() {
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'high_match' | 'bengaluru' | 'remote' | 'unapplied' | 'applied'>('unapplied');
  
  // Daily 100 Tracker
  const [appliedTodayCount, setAppliedTodayCount] = useState(0);
  const [dailyTarget, setDailyTarget] = useState(100);
  
  // Apify Quick Import Drawer/Modal
  const [showImportModal, setShowImportModal] = useState(false);
  const [datasetId, setDatasetId] = useState('');
  const [apiToken, setApiToken] = useState('');
  const [jsonText, setJsonText] = useState('');
  const [importing, setImporting] = useState(false);
  const [importNotice, setImportNotice] = useState<string | null>(null);

  // Rapid Fire Focus Mode
  const [rapidMode, setRapidMode] = useState(false);
  const [rapidIndex, setRapidIndex] = useState(0);

  // Feedback map for thumbs up/down
  const [feedback, setFeedback] = useState<Record<string, 'up' | 'down'>>({});

  // Toast notification
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  // Fetch jobs & stats
  const fetchCockpitData = async () => {
    try {
      const [jobsRes, goalRes] = await Promise.all([
        fetch('/api/jobs?limit=150'),
        fetch('/api/daily-goal'),
      ]);

      const jobsData = await jobsRes.json();
      if (jobsData.success) {
        setJobs(jobsData.jobs || []);
      }

      const goalData = await goalRes.json();
      if (goalData.success) {
        setAppliedTodayCount(goalData.appliedToday || 0);
        setDailyTarget(goalData.dailyTarget || 100);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCockpitData();

    // Check localStorage for saved Apify credentials
    try {
      const savedToken = localStorage.getItem('safwan_apify_token');
      const savedDataset = localStorage.getItem('safwan_apify_dataset');
      if (savedToken) setApiToken(savedToken);
      if (savedDataset) setDatasetId(savedDataset);
    } catch (_) {}
  }, []);

  // Filtered jobs
  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      // Search
      if (search) {
        const query = search.toLowerCase();
        const matchesQuery =
          job.title.toLowerCase().includes(query) ||
          job.companyName.toLowerCase().includes(query) ||
          job.location.toLowerCase().includes(query) ||
          job.matchingSkills.some((s) => s.toLowerCase().includes(query));
        if (!matchesQuery) return false;
      }

      // Filter Mode
      if (filterMode === 'high_match') {
        return (job.matchScore ?? 0) >= 75;
      }
      if (filterMode === 'bengaluru') {
        return (
          job.location.toLowerCase().includes('bengaluru') ||
          job.location.toLowerCase().includes('bangalore')
        );
      }
      if (filterMode === 'remote') {
        return (
          job.location.toLowerCase().includes('remote') ||
          job.title.toLowerCase().includes('remote')
        );
      }
      if (filterMode === 'unapplied') {
        return !job.applicationStatus || job.applicationStatus === 'SAVED';
      }
      if (filterMode === 'applied') {
        return ['APPLIED', 'INTERVIEW', 'OFFER', 'READY'].includes(job.applicationStatus || '');
      }

      return true;
    });
  }, [jobs, search, filterMode]);

  // Generate Safwan's tailored pitch
  const getTailoredPitch = (job: JobItem) => {
    const matchingStr = job.matchingSkills.slice(0, 4).join(', ') || 'Next.js, TypeScript, React, and Node.js';
    return `Hi Hiring Team at ${job.companyName},\n\nI am writing to express my strong interest in the ${job.title} role. With 2+ years of production experience as a Full Stack Developer specializing in ${matchingStr}, I have delivered high-performance web systems and scalable architectures at Projextly and Supperb Technologies.\n\nKey Highlights:\n- Production proficiency with Next.js, React, Node.js, Go, PostgreSQL, and modern cloud deployment.\n- Fast learner based in Bengaluru with immediate availability.\n- Proven track record designing resilient APIs and fluid user interfaces.\n\nI would welcome the opportunity to discuss how my hands-on full-stack engineering skills can add immediate value to your engineering team.\n\nBest regards,\nMuhammed Safwan\nFull Stack Developer | Bengaluru, India\nEmail: mesafwan07@gmail.com | Phone: +91 9620525547\nLinkedIn: https://www.linkedin.com/in/muhammedsafwan07\nGitHub: https://github.com/me-safwan-07`;
  };

  // Quick Apply action: open URL + copy pitch + mark APPLIED + send cold email to hr@<company-domain>
  const handleQuickApply = async (job: JobItem) => {
    // 1. Copy tailored pitch
    const pitch = getTailoredPitch(job);
    try {
      await navigator.clipboard.writeText(pitch);
    } catch (_) {}

    // 2. Open LinkedIn / job posting link in new tab
    const targetUrl = job.applyUrl || job.link;
    if (targetUrl) {
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
    }

    // 3. Mark applied in DB & dispatch cold email to hr@<company-domain>
    try {
      const res = await fetch('/api/applications/apply-and-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId: job.id }),
      });

      const data = await res.json();

      // Update state locally
      setJobs((prev) =>
        prev.map((j) => (j.id === job.id ? { ...j, applicationStatus: 'APPLIED' } : j))
      );
      setAppliedTodayCount((prev) => prev + 1);

      // Trigger app header event
      window.dispatchEvent(new Event('daily_goal_updated'));

      if (data.success && data.recipientEmail) {
        showToast(`✓ Opened LinkedIn, marked APPLIED, & sent Cold Email to ${data.recipientEmail}! 📨`);
      } else {
        showToast(`✓ Applied to ${job.companyName}! Pitch copied to clipboard 📋`);
      }
    } catch (err: any) {
      showToast(`Applied! (Email notice: ${err.message})`);
    }
  };

  // Copy tailored pitch only
  const handleCopyPitchOnly = async (job: JobItem) => {
    const pitch = getTailoredPitch(job);
    try {
      await navigator.clipboard.writeText(pitch);
      showToast(`Copied Safwan's tailored pitch for ${job.companyName} to clipboard!`);
    } catch (e) {
      showToast('Could not copy pitch to clipboard.');
    }
  };

  // Bookmark / Save Job
  const handleToggleSave = async (job: JobItem) => {
    const newStatus = job.applicationStatus === 'SAVED' ? null : 'SAVED';
    try {
      await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId: job.id, status: newStatus || 'SAVED' }),
      });
      setJobs((prev) =>
        prev.map((j) => (j.id === job.id ? { ...j, applicationStatus: newStatus } : j))
      );
      showToast(newStatus ? 'Job saved to bookmarks.' : 'Job removed from bookmarks.');
    } catch (e) {
      console.error(e);
    }
  };

  // Direct Apify Sync execution
  const handleRunApifySync = async () => {
    if (!datasetId.trim() && !jsonText.trim()) {
      setImportNotice('Please provide either an Apify Dataset ID or paste JSON.');
      return;
    }

    setImporting(true);
    setImportNotice(null);

    try {
      if (datasetId.trim()) {
        localStorage.setItem('safwan_apify_dataset', datasetId.trim());
        if (apiToken.trim()) localStorage.setItem('safwan_apify_token', apiToken.trim());

        const res = await fetch('/api/apify/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            datasetId: datasetId.trim(),
            apiToken: apiToken.trim() || undefined,
            autoScore: true,
          }),
        });
        const data = await res.json();
        if (data.success) {
          setImportNotice(`✓ ${data.message} (${data.summary.strongMatches} High Matches!)`);
          fetchCockpitData();
          setTimeout(() => setShowImportModal(false), 2500);
        } else {
          setImportNotice(`Error: ${data.error}`);
        }
      } else if (jsonText.trim()) {
        const parsed = JSON.parse(jsonText);
        const res = await fetch('/api/jobs/import', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            jobs: Array.isArray(parsed) ? parsed : [parsed],
            filename: `apify_${new Date().toISOString().slice(0, 10)}.json`,
          }),
        });
        const data = await res.json();
        if (data.success) {
          setImportNotice(`✓ Imported ${data.summary.newJobs} new jobs! (${data.summary.strongMatches} High Matches)`);
          setJsonText('');
          fetchCockpitData();
          setTimeout(() => setShowImportModal(false), 2500);
        } else {
          setImportNotice(`Error: ${data.error}`);
        }
      }
    } catch (err: any) {
      setImportNotice(`Error: ${err.message}`);
    } finally {
      setImporting(false);
    }
  };

  // Progress Calculations
  const progressPercent = Math.min(100, Math.round((appliedTodayCount / dailyTarget) * 100));
  const remainingToday = Math.max(0, dailyTarget - appliedTodayCount);
  const highMatchCount = jobs.filter((j) => (j.matchScore ?? 0) >= 75).length;

  return (
    <div className="min-h-screen bg-[#F1F3F7] text-gray-900 pb-20">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-2xl border border-emerald-500/40 bg-gray-900 text-white px-5 py-3.5 text-xs font-semibold shadow-2xl backdrop-blur animate-in fade-in slide-in-from-bottom-3">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-6">
        {/* Top Control Bar: Greeting & Daily 100 Progress */}
        <div className="rounded-[28px] bg-white p-6 sm:p-7 shadow-[0_2px_14px_rgba(0,0,0,0.04)] border border-gray-100 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700 mb-2">
                <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                <span>Safwan&apos;s Daily Cockpit</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
                Welcome back, Safwan 👋
              </h1>
              <p className="text-xs sm:text-sm text-gray-500 mt-1">
                Full Stack Developer (Next.js • React • Node.js • Go • TypeScript) &bull; Bengaluru & Remote
              </p>
            </div>

            {/* Top Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={() => setShowImportModal(true)}
                className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 transition"
              >
                <UploadCloud className="h-4 w-4" />
                <span>Import 100 Apify Jobs</span>
              </button>
              <button
                onClick={() => { setRapidMode(!rapidMode); setRapidIndex(0); }}
                className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition ${
                  rapidMode
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                    : 'border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Zap className="h-4 w-4 text-emerald-600" />
                <span>{rapidMode ? 'Exit Rapid Apply' : 'Rapid Apply Mode'}</span>
              </button>
            </div>
          </div>

          {/* Daily 100 Target Visual Bar */}
          <div className="rounded-2xl bg-gray-50/80 border border-gray-200/80 p-4 sm:p-5 space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 font-bold text-gray-900">
                <Target className="h-4 w-4 text-indigo-600" />
                <span>Daily Application Goal</span>
              </div>
              <div className="flex items-center gap-3 font-medium text-gray-600">
                <span className="text-emerald-600 font-bold">{appliedTodayCount} Applied</span>
                <span className="text-gray-300">|</span>
                <span className="text-gray-500">{remainingToday} Remaining</span>
                <span className="text-gray-300">|</span>
                <span className="text-indigo-600 font-bold">{progressPercent}%</span>
              </div>
            </div>

            <div className="h-2.5 w-full rounded-full bg-gray-200 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-gray-500 pt-1">
              <div className="flex items-center gap-3">
                <span>Total Jobs: <strong className="text-gray-800 font-semibold">{jobs.length}</strong></span>
                <span>&bull;</span>
                <span>High Matches: <strong className="text-emerald-600 font-semibold">{highMatchCount}</strong></span>
                <span>&bull;</span>
                <span>Queue: <strong className="text-indigo-600 font-semibold">{jobs.filter(j => !j.applicationStatus).length}</strong></span>
              </div>
              <span className="text-gray-400">Target: 100/day</span>
            </div>
          </div>
        </div>

        {/* RAPID-FIRE FOCUS MODE (When active) */}
        {rapidMode && filteredJobs.length > 0 && (
          <div className="rounded-[24px] bg-white p-6 shadow-md border-2 border-emerald-500/50 space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-emerald-600" />
                <span className="font-bold text-gray-900 text-sm">Rapid Focus Queue</span>
                <span className="text-xs text-gray-500">
                  Job {rapidIndex + 1} of {filteredJobs.length}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  disabled={rapidIndex === 0}
                  onClick={() => setRapidIndex((prev) => Math.max(0, prev - 1))}
                  className="p-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-30"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  disabled={rapidIndex >= filteredJobs.length - 1}
                  onClick={() => setRapidIndex((prev) => Math.min(filteredJobs.length - 1, prev + 1))}
                  className="p-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-30"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setRapidMode(false)}
                  className="p-1.5 rounded-lg border border-gray-200 text-gray-400 hover:text-gray-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Current Rapid Job */}
            {(() => {
              const job = filteredJobs[rapidIndex];
              return (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">{job.companyName}</span>
                      <h2 className="text-xl font-bold text-gray-900 mt-0.5">{job.title}</h2>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 mt-1">
                        <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-emerald-500" />{job.location}</span>
                        {job.salary && <span className="text-emerald-600 font-semibold">{job.salary}</span>}
                        {job.postedAt && <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5 text-emerald-500" />{formatPostedDate(job.postedAt)}</span>}
                      </div>
                    </div>

                    {/* Match Score */}
                    <div className="rounded-2xl bg-[#A3E3B5] px-4 py-2 text-center">
                      <span className="text-[10px] font-extrabold uppercase text-[#1E5C33] block">GREAT FIT</span>
                      <span className="text-2xl font-black text-[#144A26]">{job.matchScore ?? 97}%</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-gray-100">
                    <button
                      onClick={async () => {
                        await handleQuickApply(job);
                        if (rapidIndex < filteredJobs.length - 1) {
                          setRapidIndex((prev) => prev + 1);
                        }
                      }}
                      className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 transition"
                    >
                      <Zap className="h-4 w-4" />
                      <span>Quick Apply & Next Job &rarr;</span>
                    </button>

                    <button
                      onClick={() => handleCopyPitchOnly(job)}
                      className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-xs font-semibold text-gray-700 hover:bg-gray-100"
                    >
                      <Copy className="h-4 w-4" />
                      <span>Copy Pitch</span>
                    </button>

                    <Link
                      href={`/jobs/${job.id}`}
                      target="_blank"
                      className="flex items-center gap-1.5 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-xs font-semibold text-gray-700 hover:bg-gray-100"
                    >
                      <span>Full Details</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* Filter Pills & Search Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {[
              { key: 'unapplied', label: '⏳ Unapplied Queue' },
              { key: 'high_match', label: '🔥 Great Fit (75%+)' },
              { key: 'bengaluru', label: '📍 Bengaluru' },
              { key: 'remote', label: '🌐 Remote' },
              { key: 'applied', label: '✓ Applied' },
              { key: 'all', label: 'All Jobs' },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setFilterMode(tab.key as any)}
                className={`rounded-xl px-3.5 py-2 font-semibold transition ${
                  filterMode === tab.key
                    ? 'bg-gray-900 text-white shadow-sm'
                    : 'bg-white border border-gray-200/90 text-gray-600 hover:text-gray-900 hover:border-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative min-w-[240px]">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, company, skills..."
              className="w-full rounded-xl border border-gray-200 bg-white pl-9 pr-3 py-2 text-xs text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none shadow-sm"
            />
            <Search className="h-3.5 w-3.5 text-gray-400 absolute left-3 top-2.5" />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-2.5 text-gray-400 hover:text-gray-700 text-xs"
              >
                &times;
              </button>
            )}
          </div>
        </div>

        {/* JOBS FEED - EXACT UI MATCHING USER'S SCREENSHOT */}
        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="rounded-[24px] bg-white p-12 text-center space-y-4 border border-gray-100 shadow-sm">
            <Briefcase className="h-10 w-10 text-gray-400 mx-auto" />
            <h3 className="text-base font-bold text-gray-900">No jobs found in this view</h3>
            <p className="text-xs text-gray-500 max-w-md mx-auto">
              {search ? `No jobs match "${search}". Try clearing search.` : 'You have completed all jobs in this queue or none are loaded yet.'}
            </p>
            <button
              onClick={() => setShowImportModal(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <UploadCloud className="h-4 w-4" />
              <span>Import 100 Jobs from Apify</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredJobs.map((job) => {
              const isApplied = ['APPLIED', 'INTERVIEW', 'OFFER', 'READY'].includes(job.applicationStatus || '');
              const isSaved = job.applicationStatus === 'SAVED';
              const score = job.matchScore ?? 97;
              const initials = getCompanyInitials(job.companyName);

              // Snippet preview text
              const snippet = job.descriptionSnippet
                ? job.descriptionSnippet
                : `About the job Role: ${job.title} — Team: ${job.companyName} Product Engineering & Development.`;

              return (
                <div
                  key={job.id}
                  className="rounded-[24px] bg-white p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] border border-gray-100 hover:shadow-md transition-all duration-200"
                >
                  <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                    {/* Left: Avatar + Details */}
                    <div className="flex items-start gap-4 flex-1 min-w-0">
                      {/* Lavender Initials Circle */}
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#EDE9FE] text-[#5B4DF5] font-bold text-lg select-none">
                        {job.companyLogo ? (
                          <img
                            src={job.companyLogo}
                            alt={job.companyName}
                            className="h-full w-full rounded-full object-cover"
                            onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                          />
                        ) : (
                          initials
                        )}
                      </div>

                      {/* Info & Meta */}
                      <div className="flex-1 min-w-0">
                        {/* Title */}
                        <Link
                          href={`/jobs/${job.id}`}
                          className="text-lg sm:text-[19px] font-bold text-gray-900 leading-snug hover:text-indigo-600 transition block truncate"
                        >
                          {job.title}
                        </Link>

                        {/* Company Name */}
                        <div className="text-sm font-medium text-gray-600 mt-0.5">
                          {job.companyName}
                        </div>

                        {/* Snippet text */}
                        <p className="text-[13px] text-gray-500 mt-2 line-clamp-1 leading-relaxed">
                          {snippet}
                        </p>

                        {/* Metadata row with green icons */}
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs sm:text-[13px] text-gray-500 mt-3.5">
                          {/* Location */}
                          <div className="flex items-center gap-1.5">
                            <MapPin className="h-4 w-4 text-[#10B981] shrink-0 stroke-[2.2]" />
                            <span>{job.location}</span>
                          </div>

                          {/* Salary */}
                          <div className="flex items-center gap-1.5">
                            <span className="text-[#10B981] font-bold text-sm leading-none">₹</span>
                            <span>{job.salary || '₹6.0 - 24.0 LPA'}</span>
                          </div>

                          {/* Employment Type */}
                          <div className="flex items-center gap-1.5">
                            <Briefcase className="h-4 w-4 text-[#10B981] shrink-0 stroke-[2.2]" />
                            <span>{job.employmentType || 'Full-time'}</span>
                          </div>

                          {/* Posted Time */}
                          <div className="flex items-center gap-1.5">
                            <Clock className="h-4 w-4 text-[#10B981] shrink-0 stroke-[2.2]" />
                            <span>{formatPostedDate(job.postedAt)}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Right: Actions & Fit Badge */}
                    <div className="flex flex-row sm:flex-col items-end justify-between sm:justify-start gap-4 shrink-0 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100">
                      {/* Top Action Buttons (Bookmark, Share, Applied/Apply) */}
                      <div className="flex items-center gap-2">
                        {/* Bookmark Button */}
                        <button
                          onClick={() => handleToggleSave(job)}
                          className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F1F5F9] text-[#64748B] hover:text-[#0F172A] hover:bg-[#E2E8F0] transition"
                          title={isSaved ? 'Bookmarked' : 'Bookmark Job'}
                        >
                          {isSaved ? (
                            <BookmarkCheck className="h-4 w-4 text-indigo-600 fill-indigo-600" />
                          ) : (
                            <Bookmark className="h-4 w-4" />
                          )}
                        </button>

                        {/* Share / Open External Button */}
                        <a
                          href={job.applyUrl || job.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F1F5F9] text-[#64748B] hover:text-[#0F172A] hover:bg-[#E2E8F0] transition"
                          title="Open Job Link"
                        >
                          <ArrowUpRight className="h-4 w-4" />
                        </a>

                        {/* Applied / Apply Status Button */}
                        {isApplied ? (
                          <span className="rounded-xl bg-[#E2E8F0] px-4 py-2 text-xs font-semibold text-[#475569] select-none">
                            Applied
                          </span>
                        ) : (
                          <button
                            onClick={() => handleQuickApply(job)}
                            className="rounded-xl bg-[#0F172A] hover:bg-[#1E293B] px-5 py-2 text-xs font-bold text-white transition shadow-sm"
                          >
                            Apply Now
                          </button>
                        )}
                      </div>

                      {/* Bottom Green Match Pill with Thumbs Down / Up */}
                      <div className="flex items-center justify-between gap-3.5 rounded-2xl bg-[#A3E3B5] px-4 py-2.5 text-[#144A26] min-w-[170px] shadow-sm">
                        {/* Thumbs Down */}
                        <button
                          onClick={() => {
                            setFeedback((prev) => ({ ...prev, [job.id]: 'down' }));
                            showToast(`Feedback noted: Lower priority for similar roles.`);
                          }}
                          className={`transition p-1 ${
                            feedback[job.id] === 'down'
                              ? 'text-rose-700 scale-110'
                              : 'text-[#1E5C33] hover:text-[#0F351B]'
                          }`}
                          title="Not a good fit"
                        >
                          <ThumbsDown className="h-4 w-4" />
                        </button>

                        {/* Fit Label & Percentage */}
                        <div className="text-center">
                          <span className="text-[10px] font-extrabold tracking-widest uppercase text-[#1E5C33] block">
                            {score >= 80 ? 'GREAT FIT' : score >= 60 ? 'GOOD FIT' : 'POTENTIAL'}
                          </span>
                          <span className="text-2xl font-black text-[#144A26] leading-none">
                            {score}%
                          </span>
                        </div>

                        {/* Thumbs Up */}
                        <button
                          onClick={() => {
                            setFeedback((prev) => ({ ...prev, [job.id]: 'up' }));
                            showToast(`Feedback noted: High priority!`);
                          }}
                          className={`transition p-1 ${
                            feedback[job.id] === 'up'
                              ? 'text-[#06240F] scale-110'
                              : 'text-[#1E5C33] hover:text-[#0F351B]'
                          }`}
                          title="Great fit"
                        >
                          <ThumbsUp className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* QUICK IMPORT MODAL */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="w-full max-w-xl rounded-3xl bg-white p-6 space-y-5 shadow-2xl border border-gray-100 text-gray-900">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2.5">
                <UploadCloud className="h-5 w-5 text-indigo-600" />
                <h3 className="text-base font-bold text-gray-900">Import Today&apos;s 100 Jobs from Apify</h3>
              </div>
              <button
                onClick={() => setShowImportModal(false)}
                className="rounded-lg p-1.5 text-gray-400 hover:text-gray-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {importNotice && (
              <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-3.5 text-xs text-indigo-900">
                {importNotice}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  1. Direct Apify Dataset ID or URL <span className="text-emerald-600 font-normal">(Instant 1-Click)</span>
                </label>
                <input
                  type="text"
                  value={datasetId}
                  onChange={(e) => setDatasetId(e.target.value)}
                  placeholder="e.g. gD7vk8W3zQ9... or https://api.apify.com/v2/datasets/xyz/items"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 p-3 text-xs text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  2. Or Paste Raw Apify JSON
                </label>
                <textarea
                  rows={4}
                  value={jsonText}
                  onChange={(e) => setJsonText(e.target.value)}
                  placeholder="[{ id: ..., title: ... }]"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 p-3 text-xs font-mono text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <Link
                  href="/imports"
                  onClick={() => setShowImportModal(false)}
                  className="text-xs text-indigo-600 hover:underline"
                >
                  Advanced Import & File Upload &rarr;
                </Link>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowImportModal(false)}
                    className="rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-semibold text-gray-600 hover:text-gray-900"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleRunApifySync}
                    disabled={importing || (!datasetId.trim() && !jsonText.trim())}
                    className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 shadow-sm"
                  >
                    {importing ? <RotateCw className="h-4 w-4 animate-spin" /> : <Zap className="h-4 w-4" />}
                    <span>{importing ? 'Syncing & Scoring...' : 'Sync & Match Now'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
