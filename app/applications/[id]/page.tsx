'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import {
  FileText,
  Building2,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Copy,
  Check,
  Edit3,
  RotateCw,
  Play,
  ArrowLeft,
  FileCheck,
  Clock,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';

export default function ApplicationReviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [app, setApp] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeQuestion, setActiveQuestion] = useState('Why are you interested in this role?');
  const [customQuestion, setCustomQuestion] = useState('');
  const [generatingAnswer, setGeneratingAnswer] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [copiedCoverLetter, setCopiedCoverLetter] = useState(false);
  const [actionBanner, setActionBanner] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  const fetchApplication = async () => {
    try {
      // 1. Direct fetch by ID (supports Application ID or Job ID)
      const res = await fetch(`/api/applications/${id}`);
      const data = await res.json();
      if (data.success && data.application) {
        setApp(data.application);
        return;
      }

      // 2. Fallback to list search
      const listRes = await fetch('/api/applications');
      const listData = await listRes.json();
      if (listData.success && listData.applications) {
        const found = listData.applications.find((a: any) => a.id === id || a.jobId === id);
        if (found) {
          setApp(found);
        }
      }
    } catch (e) {
      console.error('Error fetching application:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplication();
  }, [id]);

  const toggleChecklist = async (key: string) => {
    if (!app) return;
    const current = app.checklist || {};
    const updatedChecklist = { ...current, [key]: !current[key] };

    try {
      const res = await fetch(`/api/applications/${app.id}/manual`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ checklist: updatedChecklist }),
      });
      const data = await res.json();
      if (data.success) {
        setApp((prev: any) => ({ ...prev, checklist: updatedChecklist }));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleGenerateAnswer = async (qText: string) => {
    if (!app) return;
    setGeneratingAnswer(true);
    try {
      const res = await fetch('/api/ai/answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicationId: app.id, question: qText }),
      });
      const data = await res.json();
      if (data.success) {
        await fetchApplication();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setGeneratingAnswer(false);
    }
  };

  const handleApplyAction = async (mode: 'AUTOMATIC' | 'MANUAL') => {
    if (!app) return;
    setSubmitting(true);
    setActionBanner(null);

    try {
      const res = await fetch(`/api/applications/${app.id}/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, forceApply: true, dryRun: false }),
      });
      const data = await res.json();

      if (data.success) {
        setActionBanner({
          message: data.result?.message || 'Application submitted successfully! Application status updated to Applied.',
          type: 'success',
        });
        await fetchApplication();
      } else {
        setActionBanner({
          message: data.error || 'Automation safety check paused submission for manual review.',
          type: 'info',
        });
      }
    } catch (e: any) {
      console.error(e);
      setActionBanner({
        message: e.message || 'Error occurred while executing application submission',
        type: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenManualUrl = () => {
    const targetUrl = app?.applicationUrl || app?.job?.applyUrl || app?.job?.link;
    if (targetUrl) {
      window.open(targetUrl, '_blank');
      toggleChecklist('submitted');
      setActionBanner({
        message: 'External job application portal opened in a new tab! Use the candidate toolkit below to complete form.',
        type: 'info',
      });
    }
  };

  const handleMarkAsAppliedDirect = async () => {
    if (!app) return;
    try {
      const res = await fetch(`/api/applications/${app.id}/manual`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'APPLIED',
          checklist: {
            resumeSelected: true,
            resumeUploaded: true,
            coverLetterGenerated: true,
            questionsAnalyzed: true,
            submitted: true,
            confirmed: true,
          },
        }),
      });
      const data = await res.json();
      if (data.success) {
        setActionBanner({
          message: 'Status updated to APPLIED! Application is now tracked in your pipeline.',
          type: 'success',
        });
        await fetchApplication();
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[70vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
          <p className="text-xs text-slate-400">Loading pre-flight application details...</p>
        </div>
      </div>
    );
  }

  if (!app) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <h2 className="text-xl font-bold text-white">Application record not found</h2>
        <Link href="/applications" className="mt-4 inline-block text-xs text-blue-400 hover:underline">
          &larr; Back to applications
        </Link>
      </div>
    );
  }

  const checklist = app.checklist || {
    resumeSelected: false,
    resumeUploaded: false,
    coverLetterGenerated: false,
    questionsAnalyzed: false,
    submitted: false,
    confirmed: false,
  };

  const job = app.job;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      {/* Top Breadcrumb */}
      <div className="flex items-center justify-between text-xs text-slate-400">
        <Link href="/applications" className="flex items-center gap-1 hover:text-white transition">
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Applications</span>
        </Link>

        <span className="font-mono text-[11px] text-slate-500">ID: {app.id.substring(0, 12)}...</span>
      </div>

      {/* Action Banner */}
      {actionBanner && (
        <div
          className={`flex items-center justify-between rounded-xl p-4 text-xs border ${
            actionBanner.type === 'success'
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
              : actionBanner.type === 'error'
              ? 'border-rose-500/30 bg-rose-500/10 text-rose-300'
              : 'border-blue-500/30 bg-blue-500/10 text-blue-300'
          }`}
        >
          <div className="flex items-center gap-2">
            {actionBanner.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
            ) : actionBanner.type === 'error' ? (
              <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0" />
            ) : (
              <Sparkles className="h-4 w-4 text-blue-400 shrink-0" />
            )}
            <span>{actionBanner.message}</span>
          </div>
          <button onClick={() => setActionBanner(null)} className="text-slate-400 hover:text-white text-xs ml-3 cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* Safety Notice / Status Banner */}
      {app.status === 'MANUAL_REQUIRED' && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
            <AlertTriangle className="h-4 w-4" />
            <span>Application Paused &bull; Switched to Manual Mode for Safety</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            <strong className="text-amber-200">Reason:</strong> {app.failureReason || 'Direct ATS application URL unavailable or requires candidate account authentication.'}
          </p>
          <div className="pt-2 flex items-center gap-3">
            <a
              href={app.applicationUrl || job.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-500 transition"
            >
              <span>Open Application Portal</span>
              <ExternalLink className="h-3 w-3" />
            </a>
            <span className="text-[11px] text-slate-400">Copy pre-verified answers below into the form.</span>
          </div>
        </div>
      )}

      {/* Main Review Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left Column (2 cols wide): Candidate Materials & AI Answers */}
        <div className="lg:col-span-2 space-y-6">
          {/* Target Role & Candidate Info */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-blue-400">Target Role</span>
                <h1 className="text-xl font-bold text-white mt-1">{job?.title}</h1>
                <p className="text-xs text-slate-400 mt-0.5">{job?.companyName} &bull; {job?.location}</p>
              </div>

              <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold border ${
                app.status === 'OFFER' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                app.status === 'INTERVIEW' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' :
                app.status === 'APPLIED' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                app.status === 'MANUAL_REQUIRED' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                'bg-slate-800 text-slate-300 border-slate-700'
              }`}>
                {app.status}
              </span>
            </div>

            {/* Candidate Verification Card */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-200">Candidate Profile Verified</span>
                <span className="text-[11px] text-emerald-400 flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Truth Grounded
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-slate-400 pt-1">
                <div>
                  <span className="block text-slate-500">Applicant:</span>
                  <span className="text-slate-200 font-medium">{app.user?.name || 'Muhammed Safwan'}</span>
                </div>
                <div>
                  <span className="block text-slate-500">Resume:</span>
                  <span className="text-slate-200 font-medium">{app.resume?.name || 'Full Stack Resume'}</span>
                </div>
                <div>
                  <span className="block text-slate-500">Experience:</span>
                  <span className="text-slate-200 font-medium">2.0 Years</span>
                </div>
                <div>
                  <span className="block text-slate-500">Notice Period:</span>
                  <span className="text-slate-200 font-medium">Immediate (0 Days)</span>
                </div>
              </div>
            </div>
          </div>

          {/* AI Grounded Application Answers */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-blue-400" />
                  AI Application Answer Generator
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Strictly verified from your real project history (Playform, Projextly).</p>
              </div>
            </div>

            {/* Quick question presets */}
            <div className="flex flex-wrap gap-2 text-xs">
              {[
                'Why are you interested in this role?',
                'Describe your experience with React and Next.js.',
                'Describe your experience with PostgreSQL and APIs.',
                'Will you require visa sponsorship?',
              ].map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setActiveQuestion(q);
                    handleGenerateAnswer(q);
                  }}
                  disabled={generatingAnswer}
                  className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-[11px] text-slate-300 hover:border-slate-700 hover:text-white transition disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Custom Question Input */}
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Or ask AI to generate an answer to any custom question on the form..."
                value={customQuestion}
                onChange={(e) => setCustomQuestion(e.target.value)}
                className="flex-1 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
              />
              <button
                onClick={() => {
                  if (customQuestion) {
                    handleGenerateAnswer(customQuestion);
                    setCustomQuestion('');
                  }
                }}
                disabled={generatingAnswer || !customQuestion}
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50 transition"
              >
                {generatingAnswer ? 'Generating...' : 'Answer'}
              </button>
            </div>

            {/* Existing Generated Answers */}
            <div className="space-y-3 pt-2">
              {app.answers && app.answers.length > 0 ? (
                app.answers.map((ans: any) => (
                  <div key={ans.id} className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-blue-300">&ldquo;{ans.question}&rdquo;</span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(ans.answer);
                          alert('Answer copied to clipboard!');
                        }}
                        className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-white bg-slate-800 px-2 py-1 rounded"
                      >
                        <Copy className="h-3 w-3" />
                        <span>Copy</span>
                      </button>
                    </div>
                    <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-line">{ans.answer}</p>
                    {ans.sourceData && (
                      <span className="text-[10px] text-slate-500 block pt-1">
                        Grounded on: {ans.sourceData}
                      </span>
                    )}
                  </div>
                ))
              ) : (
                <div className="rounded-xl border border-slate-800/80 bg-slate-900/40 p-4 text-center text-xs text-slate-500">
                  Select a preset question above to generate an authentic response.
                </div>
              )}
            </div>
          </div>

          {/* Tailored Cover Letter Card */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <FileText className="h-4 w-4 text-indigo-400" />
                Tailored Cover Letter
              </h3>
              {app.coverLetter && (
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(app.coverLetter);
                    setCopiedCoverLetter(true);
                    setTimeout(() => setCopiedCoverLetter(false), 2000);
                  }}
                  className="flex items-center gap-1 text-xs text-slate-400 hover:text-white bg-slate-800 px-2.5 py-1 rounded-lg"
                >
                  {copiedCoverLetter ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedCoverLetter ? 'Copied' : 'Copy'}</span>
                </button>
              )}
            </div>

            <textarea
              rows={8}
              value={app.coverLetter || ''}
              onChange={(e) => setApp({ ...app, coverLetter: e.target.value })}
              placeholder="Cover letter content..."
              className="w-full rounded-xl border border-slate-800 bg-slate-900/90 p-4 text-xs text-slate-200 font-sans leading-relaxed focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Right Column: Pre-Flight Checklist & Submission Actions */}
        <div className="space-y-6">
          {/* Interactive Checklist */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <FileCheck className="h-4 w-4 text-emerald-400" />
              Application Checklist
            </h3>

            <div className="space-y-2.5 text-xs">
              {[
                { key: 'resumeSelected', label: 'Resume Selected & Verified' },
                { key: 'resumeUploaded', label: 'Resume Uploaded to Form' },
                { key: 'coverLetterGenerated', label: 'Cover Letter Prepared' },
                { key: 'questionsAnalyzed', label: 'Application Questions Grounded' },
                { key: 'submitted', label: 'Application Form Submitted' },
                { key: 'confirmed', label: 'Confirmation Email Received' },
              ].map((item) => (
                <div
                  key={item.key}
                  onClick={() => toggleChecklist(item.key)}
                  className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-slate-900 cursor-pointer transition select-none"
                >
                  <input
                    type="checkbox"
                    checked={!!checklist[item.key]}
                    readOnly
                    className="h-4 w-4 rounded border-slate-700 bg-slate-900 text-blue-600 focus:ring-0 cursor-pointer"
                  />
                  <span className={checklist[item.key] ? 'text-slate-200 font-medium' : 'text-slate-500'}>
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Action Trigger Buttons */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 space-y-3">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Execute Submission</h3>

            {/* Approve & Apply Automatically */}
            <button
              onClick={() => handleApplyAction('AUTOMATIC')}
              disabled={submitting || app.status === 'APPLIED'}
              className={`w-full flex items-center justify-center gap-2 rounded-xl py-3.5 text-xs font-bold transition cursor-pointer ${
                app.status === 'APPLIED'
                  ? 'bg-neutral-900 text-white border border-neutral-700 cursor-default'
                  : 'bg-white text-black hover:bg-neutral-200'
              } disabled:opacity-60`}
            >
              {submitting ? (
                <>
                  <RotateCw className="h-4 w-4 animate-spin" />
                  <span>Submitting Application...</span>
                </>
              ) : app.status === 'APPLIED' ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-white" />
                  <span>Applied Successfully</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-black text-black" />
                  <span>Approve & Apply Automatically</span>
                </>
              )}
            </button>

            {/* Apply Manually Button */}
            <button
              onClick={handleOpenManualUrl}
              className="w-full flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900/90 py-3.5 text-xs font-bold text-slate-200 hover:text-white hover:bg-slate-800 hover:border-slate-600 transition cursor-pointer"
            >
              <ExternalLink className="h-4 w-4 text-emerald-400" />
              <span>Apply Manually (Open Portal)</span>
            </button>

            {/* Mark as Applied Direct */}
            {app.status !== 'APPLIED' && (
              <button
                onClick={handleMarkAsAppliedDirect}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 py-2.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 transition cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Quick Mark as Applied</span>
              </button>
            )}

            <Link
              href={`/jobs/${job.id}`}
              className="w-full block text-center py-2 text-xs text-slate-400 hover:text-white transition"
            >
              Cancel & Return to Job
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
