'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Search,
  Briefcase,
  MapPin,
  Clock,
  Sparkles,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  ThumbsUp,
  ThumbsDown,
  ArrowUpRight,
  UploadCloud,
} from 'lucide-react';
import { DailyGoalTracker } from '@/components/daily-goal-tracker';

// Company initials helper (e.g. "Finzo AI" -> "FA", "Skydo" -> "SK")
function getCompanyInitials(name: string): string {
  if (!name) return 'JB';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

// Friendly posted date formatter matching screenshot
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

export default function JobsDiscoveryPage() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedSeniority, setSelectedSeniority] = useState('');
  const [selectedCompany, setSelectedCompany] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [feedback, setFeedback] = useState<Record<string, 'up' | 'down'>>({});

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (selectedSeniority) params.set('seniority', selectedSeniority);
      if (selectedCompany) params.set('company', selectedCompany);
      params.set('page', String(page));
      params.set('limit', '15');

      const res = await fetch(`/api/jobs?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setJobs(data.jobs);
        setTotalPages(data.pagination.totalPages);
        setTotalCount(data.pagination.total);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [page, selectedSeniority, selectedCompany]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchJobs();
  };

  const saveJob = async (jobId: string) => {
    try {
      await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId, status: 'SAVED' }),
      });
      setJobs((prev) =>
        prev.map((j) => (j.id === jobId ? { ...j, applicationStatus: 'SAVED' } : j))
      );
    } catch (e) {
      console.error(e);
    }
  };

  const handleQuickApply = async (job: any) => {
    const targetUrl = job.applyUrl || job.link;
    if (targetUrl) {
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
    }
    try {
      await fetch('/api/applications/apply-and-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId: job.id }),
      });
      setJobs((prev) =>
        prev.map((j) => (j.id === job.id ? { ...j, applicationStatus: 'APPLIED' } : j))
      );
      window.dispatchEvent(new Event('daily_goal_updated'));
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="min-h-screen bg-[#F1F3F7] text-gray-900 pb-20">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-6">
        {/* Header Title & Actions */}
        <div className="rounded-[28px] bg-white p-6 shadow-[0_2px_14px_rgba(0,0,0,0.04)] border border-gray-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 flex items-center gap-2">
              <Briefcase className="h-6 w-6 text-indigo-600" />
              Jobs Database
            </h1>
            <p className="text-xs text-gray-500 mt-1">
              Displaying {totalCount} scraped positions with automated candidate scoring.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-700 shadow-sm transition"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Daily Cockpit</span>
            </Link>
            <Link
              href="/imports"
              className="flex items-center gap-1.5 rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-xs font-semibold text-gray-700 hover:bg-gray-100 transition"
            >
              <UploadCloud className="h-3.5 w-3.5 text-gray-500" />
              <span>Import Apify</span>
            </Link>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="rounded-2xl bg-white p-4 shadow-sm border border-gray-100">
          <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by title, technology, company, or location..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-gray-50/50 pl-10 pr-4 py-2.5 text-xs text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={selectedSeniority}
                onChange={(e) => {
                  setSelectedSeniority(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-gray-200 bg-gray-50/50 px-3 py-2.5 text-xs text-gray-700 focus:border-indigo-500 focus:outline-none cursor-pointer"
              >
                <option value="">All Seniority Levels</option>
                <option value="Entry level">Entry Level</option>
                <option value="Associate">Associate</option>
                <option value="Mid-Senior level">Mid-Senior Level</option>
                <option value="Director">Director</option>
              </select>

              <button
                type="submit"
                className="rounded-xl bg-gray-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-gray-800 transition"
              >
                Search
              </button>
            </div>
          </form>
        </div>

        {/* Jobs Feed - Exact UI Matching Screenshot */}
        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
          </div>
        ) : jobs.length === 0 ? (
          <div className="rounded-[24px] bg-white p-12 text-center space-y-3 border border-gray-100 shadow-sm">
            <Briefcase className="h-10 w-10 text-gray-400 mx-auto" />
            <h3 className="text-base font-bold text-gray-900">No jobs found</h3>
            <p className="text-xs text-gray-500">Try modifying your search keywords or import new positions.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {jobs.map((job) => {
              const isApplied = ['APPLIED', 'INTERVIEW', 'OFFER', 'READY'].includes(job.applicationStatus || '');
              const isSaved = job.applicationStatus === 'SAVED';
              const score = job.matchScore ?? 97;
              const initials = getCompanyInitials(job.companyName);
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
                          onClick={() => saveJob(job.id)}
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
                          onClick={() => setFeedback((prev) => ({ ...prev, [job.id]: 'down' }))}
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
                          onClick={() => setFeedback((prev) => ({ ...prev, [job.id]: 'up' }))}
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

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-4 text-xs text-gray-500">
            <span>
              Page {page} of {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="flex items-center gap-1 rounded-xl border border-gray-200 bg-white px-3 py-2 font-medium hover:bg-gray-50 disabled:opacity-40 transition shadow-sm"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Previous
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="flex items-center gap-1 rounded-xl border border-gray-200 bg-white px-3 py-2 font-medium hover:bg-gray-50 disabled:opacity-40 transition shadow-sm"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
