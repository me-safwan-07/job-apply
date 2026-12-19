'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  FileText,
  Filter,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Play,
  RotateCw,
  Sparkles,
  ExternalLink,
  ChevronRight,
  MoreVertical,
} from 'lucide-react';

const STATUS_TABS = [
  { key: 'ALL', label: 'All Applications' },
  { key: 'APPLIED', label: 'Submitted (Applied)' },
  { key: 'INTERVIEW', label: 'Interviews' },
  { key: 'OFFER', label: 'Offers' },
  { key: 'MANUAL_REQUIRED', label: 'Manual Required' },
  { key: 'READY', label: 'Ready to Apply' },
  { key: 'SAVED', label: 'Saved' },
];

export default function ApplicationsTrackerPage() {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('ALL');

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/applications?status=${activeTab}`);
      const data = await res.json();
      if (data.success) {
        setApplications(data.applications);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [activeTab]);

  const updateStatus = async (appId: string, newStatus: string) => {
    try {
      await fetch(`/api/applications/${appId}/manual`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      fetchApplications();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <FileText className="h-6 w-6 text-blue-500" />
            Application Lifecycle Tracker
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Track status transitions, safe automation checkpoints, interviews, and offers with duplicate protection.
          </p>
        </div>

        <Link
          href="/jobs"
          className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-blue-500/20 hover:bg-blue-500 transition"
        >
          <span>Find Jobs to Apply</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-medium transition ${
              activeTab === tab.key
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20 font-semibold'
                : 'border border-slate-800 bg-slate-900/80 text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main Applications Table */}
      <div className="glass-panel rounded-2xl border border-slate-800/80 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 bg-slate-900/50 text-[11px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="py-3 px-4 font-semibold">Company & Position</th>
                <th className="py-3 px-3 font-semibold">Method</th>
                <th className="py-3 px-3 font-semibold">Pipeline Status</th>
                <th className="py-3 px-3 font-semibold">Checklist</th>
                <th className="py-3 px-3 font-semibold">Date</th>
                <th className="py-3 px-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    <div className="flex flex-col items-center gap-2">
                      <RotateCw className="h-5 w-5 animate-spin text-blue-500" />
                      <span>Loading pipeline applications...</span>
                    </div>
                  </td>
                </tr>
              ) : applications.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    No applications currently under &ldquo;{activeTab}&rdquo; filter.
                  </td>
                </tr>
              ) : (
                applications.map((app) => {
                  const checklist = app.checklist || {};
                  const checklistItems = Object.values(checklist);
                  const completedCount = checklistItems.filter(Boolean).length;

                  return (
                    <tr key={app.id} className="hover:bg-slate-900/40 transition">
                      <td className="py-3.5 px-4">
                        <Link href={`/jobs/${app.jobId}`} className="font-semibold text-white hover:text-blue-400">
                          {app.job?.title}
                        </Link>
                        <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                          <span>{app.job?.companyName}</span>
                          <span>&bull;</span>
                          <span>{app.job?.location}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <span
                          className={`inline-flex rounded px-2 py-0.5 text-[10px] font-medium border ${
                            app.applicationMethod === 'AUTOMATIC'
                              ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                              : 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                          }`}
                        >
                          {app.applicationMethod}
                        </span>
                      </td>

                      <td className="py-3.5 px-3">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold border ${
                            app.status === 'OFFER'
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                              : app.status === 'INTERVIEW'
                              ? 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                              : app.status === 'APPLIED'
                              ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                              : app.status === 'MANUAL_REQUIRED'
                              ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                              : app.status === 'READY'
                              ? 'bg-teal-500/10 text-teal-400 border-teal-500/20'
                              : 'bg-slate-800 text-slate-400 border-slate-700'
                          }`}
                        >
                          {app.status}
                        </span>
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-1.5 text-xs text-slate-400">
                          <CheckCircle2
                            className={`h-3.5 w-3.5 ${
                              completedCount === 6 ? 'text-emerald-400' : 'text-slate-500'
                            }`}
                          />
                          <span>
                            {completedCount} / 6 steps
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-3 text-slate-400 text-xs">
                        {app.appliedAt ? new Date(app.appliedAt).toLocaleDateString() : 'In Progress'}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/applications/${app.id}`}
                            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 border border-slate-800 px-3 py-1.5 text-[11px] font-semibold text-slate-200 hover:text-white hover:bg-slate-800 transition"
                          >
                            <span>Review</span>
                            <ArrowUpRight className="h-3 w-3" />
                          </Link>

                          {/* Quick stage toggle buttons */}
                          {app.status !== 'APPLIED' && (
                            <button
                              onClick={() => updateStatus(app.id, 'APPLIED')}
                              title="Mark as Applied"
                              className="rounded-lg bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 px-2 py-1 text-[10px] font-medium"
                            >
                              Applied
                            </button>
                          )}
                          {app.status === 'APPLIED' && (
                            <button
                              onClick={() => updateStatus(app.id, 'INTERVIEW')}
                              title="Mark as Interview"
                              className="rounded-lg bg-purple-600/20 text-purple-400 hover:bg-purple-600/30 px-2 py-1 text-[10px] font-medium"
                            >
                              Interview
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
