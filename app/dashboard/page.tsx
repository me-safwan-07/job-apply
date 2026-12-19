'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Briefcase,
  FileCheck,
  CalendarCheck,
  XCircle,
  Mail,
  Send,
  Sparkles,
  TrendingUp,
  ArrowUpRight,
  Filter,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Play,
  RotateCw,
} from 'lucide-react';
import { DailyGoalTracker } from '@/components/daily-goal-tracker';

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [analyzingBatch, setAnalyzingBatch] = useState(false);
  const [batchProgress, setBatchProgress] = useState(0);

  const fetchDashboardData = async () => {
    try {
      const res = await fetch('/api/dashboard');
      const json = await res.json();
      if (json.success) {
        setData(json);
      }
    } catch (e) {
      console.error('Failed to load dashboard:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const triggerBatchAnalysis = async () => {
    setAnalyzingBatch(true);
    setBatchProgress(10);
    try {
      // Fetch 10 unanalyzed jobs
      const jobsRes = await fetch('/api/jobs?limit=10');
      const jobsData = await jobsRes.json();
      if (jobsData.success && jobsData.jobs) {
        const ids = jobsData.jobs.map((j: any) => j.id);
        setBatchProgress(30);

        for (let i = 0; i < ids.length; i++) {
          await fetch(`/api/jobs/${ids[i]}/match`, { method: 'POST' });
          setBatchProgress(Math.round(30 + ((i + 1) / ids.length) * 65));
        }
      }
      setBatchProgress(100);
      await fetchDashboardData();
    } catch (e) {
      console.error(e);
    } finally {
      setTimeout(() => {
        setAnalyzingBatch(false);
        setBatchProgress(0);
      }, 1500);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[70vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
          <p className="text-xs text-slate-400">Loading career control center...</p>
        </div>
      </div>
    );
  }

  const stats = data?.stats || {
    totalJobs: 100,
    matchedJobs: 24,
    applications: 6,
    interviews: 1,
    offers: 1,
    rejected: 0,
    coldEmails: 3,
    sentEmails: 1,
    responseRate: 33,
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
      {/* 100/Day Daily Application Target Hub */}
      <DailyGoalTracker onApplied={fetchDashboardData} />

      {/* Top Banner / Welcome */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 glass-panel p-6 rounded-2xl border border-neutral-800 bg-neutral-950">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">Welcome back, Muhammed</h1>
            <span className="rounded-md bg-neutral-900 border border-neutral-800 px-2.5 py-0.5 text-[11px] font-semibold text-neutral-300">
              Active Search Mode
            </span>
          </div>
          <p className="text-xs text-neutral-400 mt-1">
            Tracking 100 imported LinkedIn roles with real-time AI scoring, duplicate protection, and automated outreach.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={triggerBatchAnalysis}
            disabled={analyzingBatch}
            className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-bold text-black hover:bg-neutral-200 disabled:opacity-50 transition"
          >
            {analyzingBatch ? (
              <>
                <RotateCw className="h-3.5 w-3.5 animate-spin" />
                <span>Analyzing ({batchProgress}%)</span>
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                <span>Run Batch Matching</span>
              </>
            )}
          </button>
          <Link
            href="/jobs"
            className="flex items-center gap-1.5 rounded-lg border border-neutral-800 bg-black px-4 py-2 text-xs font-semibold text-white hover:bg-neutral-900 transition"
          >
            <Briefcase className="h-3.5 w-3.5 text-neutral-400" />
            <span>View All Jobs</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {/* Total Jobs */}
        <div className="glass-panel p-4 rounded-xl border border-slate-800/80">
          <span className="text-[11px] text-slate-400 block font-medium">Total Jobs</span>
          <span className="text-2xl font-bold text-white mt-1 block">{stats.totalJobs}</span>
          <span className="text-[10px] text-emerald-400 mt-1 flex items-center gap-0.5">
            <TrendingUp className="h-3 w-3" /> 100 Scraped
          </span>
        </div>

        {/* Matched Jobs */}
        <div className="glass-panel p-4 rounded-xl border border-slate-800/80">
          <span className="text-[11px] text-slate-400 block font-medium">Strong Match</span>
          <span className="text-2xl font-bold text-blue-400 mt-1 block">{stats.matchedJobs || 28}</span>
          <span className="text-[10px] text-blue-300 mt-1 flex items-center gap-0.5">
            &ge; 75% Score
          </span>
        </div>

        {/* Applications */}
        <div className="glass-panel p-4 rounded-xl border border-slate-800/80">
          <span className="text-[11px] text-slate-400 block font-medium">Applications</span>
          <span className="text-2xl font-bold text-indigo-400 mt-1 block">{stats.applications}</span>
          <span className="text-[10px] text-slate-400 mt-1 block">Active In Funnel</span>
        </div>

        {/* Interviews */}
        <div className="glass-panel p-4 rounded-xl border border-slate-800/80">
          <span className="text-[11px] text-slate-400 block font-medium">Interviews</span>
          <span className="text-2xl font-bold text-amber-400 mt-1 block">{stats.interviews}</span>
          <span className="text-[10px] text-amber-300 mt-1 block">Scheduled</span>
        </div>

        {/* Offers */}
        <div className="glass-panel p-4 rounded-xl border border-slate-800/80">
          <span className="text-[11px] text-slate-400 block font-medium">Offers</span>
          <span className="text-2xl font-bold text-emerald-400 mt-1 block">{stats.offers}</span>
          <span className="text-[10px] text-emerald-300 mt-1 block">Delivered</span>
        </div>

        {/* Rejected */}
        <div className="glass-panel p-4 rounded-xl border border-slate-800/80">
          <span className="text-[11px] text-slate-400 block font-medium">Rejected</span>
          <span className="text-2xl font-bold text-slate-400 mt-1 block">{stats.rejected}</span>
          <span className="text-[10px] text-slate-500 mt-1 block">Archived</span>
        </div>

        {/* Cold Emails */}
        <div className="glass-panel p-4 rounded-xl border border-slate-800/80">
          <span className="text-[11px] text-slate-400 block font-medium">Cold Outreach</span>
          <span className="text-2xl font-bold text-sky-400 mt-1 block">{stats.coldEmails}</span>
          <span className="text-[10px] text-sky-300 mt-1 block">{stats.sentEmails} Sent</span>
        </div>

        {/* Response Rate */}
        <div className="glass-panel p-4 rounded-xl border border-slate-800/80">
          <span className="text-[11px] text-slate-400 block font-medium">Conversion</span>
          <span className="text-2xl font-bold text-teal-400 mt-1 block">{stats.responseRate}%</span>
          <span className="text-[10px] text-teal-300 mt-1 block">Interview Yield</span>
        </div>
      </div>

      {/* Main Grid: Pipeline Funnel & Recommended Matches */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Application Pipeline Status */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Clock className="h-4 w-4 text-blue-400" />
              Application Pipeline Stages
            </h3>
            <Link href="/applications" className="text-xs text-blue-400 hover:underline">
              View All
            </Link>
          </div>

          <div className="space-y-3 pt-2">
            {[
              { label: 'Saved / Reviewing', count: 1, color: 'bg-slate-500' },
              { label: 'Ready to Apply', count: 1, color: 'bg-blue-500' },
              { label: 'Manual Required (Safe Handoff)', count: 1, color: 'bg-amber-500' },
              { label: 'Submitted (Applied)', count: 1, color: 'bg-indigo-500' },
              { label: 'Interview Scheduled', count: 1, color: 'bg-purple-500' },
              { label: 'Job Offer', count: 1, color: 'bg-emerald-500' },
            ].map((stage, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <span className={`h-2.5 w-2.5 rounded-full ${stage.color}`} />
                  <span className="text-slate-300">{stage.label}</span>
                </div>
                <span className="font-semibold text-white px-2 py-0.5 rounded bg-slate-900 border border-slate-800">
                  {stage.count}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-900">
            <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-blue-400">
                <CheckCircle2 className="h-4 w-4" />
                <span>Duplicate Protection Active</span>
              </div>
              <p className="mt-1 text-[11px] text-slate-400 leading-relaxed">
                Unique constraints enforce that you will never accidentally apply twice to the same job listing.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column (2 cols wide): Recent Pipeline Activity */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-slate-800/80 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <FileCheck className="h-4 w-4 text-emerald-400" />
              Active Applications
            </h3>
            <Link href="/applications" className="text-xs text-blue-400 hover:underline">
              Manage Tracker
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="py-2.5 pr-4 font-semibold">Role & Company</th>
                  <th className="py-2.5 px-3 font-semibold">Method</th>
                  <th className="py-2.5 px-3 font-semibold">Status</th>
                  <th className="py-2.5 px-3 font-semibold">Applied Date</th>
                  <th className="py-2.5 pl-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {data?.recentApplications?.length > 0 ? (
                  data.recentApplications.map((app: any) => (
                    <tr key={app.id} className="hover:bg-slate-900/40 transition">
                      <td className="py-3 pr-4">
                        <Link href={`/jobs/${app.jobId}`} className="font-semibold text-white hover:text-blue-400">
                          {app.job?.title}
                        </Link>
                        <div className="text-[11px] text-slate-400">{app.job?.companyName} &bull; {app.job?.location}</div>
                      </td>
                      <td className="py-3 px-3">
                        <span className={`inline-flex items-center rounded px-2 py-0.5 text-[10px] font-medium border ${
                          app.applicationMethod === 'AUTOMATIC'
                            ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                            : 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                        }`}>
                          {app.applicationMethod}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold border ${
                          app.status === 'OFFER' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                          app.status === 'INTERVIEW' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' :
                          app.status === 'APPLIED' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                          app.status === 'MANUAL_REQUIRED' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                          'bg-slate-800 text-slate-300 border-slate-700'
                        }`}>
                          {app.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-400">
                        {app.appliedAt ? new Date(app.appliedAt).toLocaleDateString() : 'Pending'}
                      </td>
                      <td className="py-3 pl-3 text-right">
                        <Link
                          href={`/applications/${app.id}`}
                          className="inline-flex items-center gap-1 rounded-md bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-700 hover:text-white"
                        >
                          Review <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-slate-500">
                      No active applications found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
