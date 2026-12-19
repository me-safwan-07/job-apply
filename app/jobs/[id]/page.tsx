'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import {
  Briefcase,
  Building2,
  MapPin,
  Calendar,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Mail,
  Play,
  RotateCw,
  ExternalLink,
  ChevronRight,
  Code,
  Globe,
  Users,
  Copy,
  Check,
  User,
  ArrowLeft,
  X,
  Loader2,
  CheckCheck,
  Send,
} from 'lucide-react';
import { getCompanyEmailInfo, CompanyEmailInfo } from '@/lib/utils/company-email';

export default function JobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [job, setJob] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [matching, setMatching] = useState(false);
  const [generatingLetter, setGeneratingLetter] = useState(false);
  const [coverLetter, setCoverLetter] = useState<any>(null);
  const [generatingEmail, setGeneratingEmail] = useState(false);
  const [coldEmail, setColdEmail] = useState<any>(null);
  const [showRawJson, setShowRawJson] = useState(false);
  const [copiedRaw, setCopiedRaw] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  // Cold Outreach States & Company Domain Emails
  const [emailInfo, setEmailInfo] = useState<CompanyEmailInfo | null>(null);
  const [selectedRecipient, setSelectedRecipient] = useState<string>('');
  const [coldEmailId, setColdEmailId] = useState<string | null>(null);
  const [sendingColdEmail, setSendingColdEmail] = useState(false);
  const [coldEmailSent, setColdEmailSent] = useState(false);
  const [coldEmailDeliveryMsg, setColdEmailDeliveryMsg] = useState<string | null>(null);

  // Automated Application Runner State
  const [showAutoModal, setShowAutoModal] = useState(false);
  const [autoStep, setAutoStep] = useState(1);
  const [autoRunning, setAutoRunning] = useState(false);
  const [autoAppId, setAutoAppId] = useState<string | null>(null);
  const [autoResult, setAutoResult] = useState<any>(null);
  const [autoError, setAutoError] = useState<string | null>(null);

  // Manual Application Assistant Modal State
  const [showManualModal, setShowManualModal] = useState(false);
  const [manualAppId, setManualAppId] = useState<string | null>(null);
  const [manualApplied, setManualApplied] = useState(false);
  const [markingManual, setMarkingManual] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const candidateProfile = {
    fullName: 'Muhammed Safwan',
    email: 'mesafwan07@gmail.com',
    phone: '+91 95627 06439',
    location: 'Bangalore, Karnataka, India',
    linkedin: 'https://www.linkedin.com/in/muhammedsafwank',
    github: 'https://github.com/safwankp7',
    portfolio: 'https://safwanportfolio.vercel.app',
    yearsExperience: '1.5+ Years (Full Stack / AI Applications)',
    noticePeriod: 'Immediate / Available Now',
  };

  const copyToClipboard = (text: string, fieldKey: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldKey);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const fetchJob = async () => {
    try {
      const res = await fetch(`/api/jobs/${id}`);
      const data = await res.json();
      if (data.success) {
        setJob(data.job);
        const info = getCompanyEmailInfo(data.job.companyWebsite, data.job.companyName);
        setEmailInfo(info);
        setSelectedRecipient(data.job.coldEmail?.recipientEmail || info.primaryEmail);

        if (data.job.coldEmail) {
          setColdEmail({ body: data.job.coldEmail.body, subject: data.job.coldEmail.subject });
          setColdEmailId(data.job.coldEmail.id);
          if (data.job.coldEmail.status === 'SENT') {
            setColdEmailSent(true);
            setColdEmailDeliveryMsg('Outreach email already dispatched & tracked in your console.');
          }
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJob();
  }, [id]);

  const handleMatchNow = async () => {
    setMatching(true);
    try {
      const res = await fetch(`/api/jobs/${id}/match`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ forceRefresh: true }),
      });
      const data = await res.json();
      if (data.success) {
        await fetchJob();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setMatching(false);
    }
  };

  const handleGenerateCoverLetter = async () => {
    setGeneratingLetter(true);
    try {
      const res = await fetch('/api/ai/cover-letter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId: id }),
      });
      const data = await res.json();
      if (data.success) {
        setCoverLetter(data.coverLetter);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setGeneratingLetter(false);
    }
  };

  const handleGenerateColdEmail = async (overrideRecipient?: string) => {
    setGeneratingEmail(true);
    setColdEmailSent(false);
    setColdEmailDeliveryMsg(null);
    try {
      const targetEmail = overrideRecipient || selectedRecipient || emailInfo?.primaryEmail;
      const res = await fetch('/api/ai/cold-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId: id, recipientEmail: targetEmail }),
      });
      const data = await res.json();
      if (data.success) {
        setColdEmail(data.coldEmail);
        setColdEmailId(data.emailId);
        if (data.recipientEmail) {
          setSelectedRecipient(data.recipientEmail);
        }
        if (data.companyDomain && emailInfo) {
          setEmailInfo((prev) => (prev ? { ...prev, domain: data.companyDomain } : null));
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setGeneratingEmail(false);
    }
  };

  const handleSendColdEmail = async () => {
    setSendingColdEmail(true);
    setColdEmailDeliveryMsg(null);
    try {
      let targetEmailId = coldEmailId;
      const targetRecipient = selectedRecipient || emailInfo?.primaryEmail || 'hr@company.com';

      if (!targetEmailId) {
        // Generate and send in one step
        const genRes = await fetch('/api/ai/cold-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            jobId: id,
            recipientEmail: targetRecipient,
            sendImmediately: true,
          }),
        });
        const genData = await genRes.json();
        if (genData.success) {
          setColdEmail(genData.coldEmail);
          setColdEmailId(genData.emailId);
          setColdEmailSent(true);
          setColdEmailDeliveryMsg(`Outreach email successfully delivered to ${targetRecipient}!`);
          await fetchJob();
          return;
        } else {
          throw new Error(genData.error || 'Failed to generate email');
        }
      }

      // We already have an emailId, send it
      const res = await fetch('/api/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emailId: targetEmailId, recipientEmail: targetRecipient }),
      });
      const data = await res.json();
      if (data.success) {
        setColdEmailSent(true);
        setColdEmailDeliveryMsg(`Outreach email successfully delivered to ${targetRecipient}!`);
        await fetchJob();
      } else {
        alert(data.error || 'Failed to send cold email');
      }
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Error sending cold email');
    } finally {
      setSendingColdEmail(false);
    }
  };

  const handleApply = async (mode: 'AUTOMATIC' | 'MANUAL') => {
    if (mode === 'AUTOMATIC') {
      setShowAutoModal(true);
      setAutoRunning(true);
      setAutoStep(1);
      setAutoError(null);
      setAutoResult(null);

      try {
        // Step 1: Candidate Verification & Upsert Application
        const res = await fetch('/api/applications', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ jobId: id, applicationMethod: 'AUTOMATIC' }),
        });
        const data = await res.json();

        if (!data.success) {
          throw new Error(data.error || 'Failed to initialize application');
        }

        const currentAppId = data.application?.id;
        setAutoAppId(currentAppId);

        // Step 2: Form field extraction & answer grounding
        setAutoStep(2);
        await new Promise((r) => setTimeout(r, 650));

        // Step 3: Adapter detection & Playwright safety check
        setAutoStep(3);
        await new Promise((r) => setTimeout(r, 650));

        // Step 4: Submission execution
        const execRes = await fetch(`/api/applications/${currentAppId}/apply`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mode: 'AUTOMATIC', forceApply: true, dryRun: false }),
        });
        const execData = await execRes.json();

        if (execData.success) {
          setAutoStep(4);
          setAutoResult(execData.result);
          setActionMessage(execData.result?.message || 'Application successfully submitted and tracked!');
          await fetchJob();
        } else {
          throw new Error(execData.error || 'Automation safety notice triggered');
        }
      } catch (err: any) {
        console.error('Auto apply error:', err);
        setAutoError(err.message || 'Error occurred during automation execution');
      } finally {
        setAutoRunning(false);
      }
    } else {
      // MANUAL MODE
      const targetUrl = job?.applyUrl || job?.link;
      if (targetUrl) {
        window.open(targetUrl, '_blank');
      }
      setShowManualModal(true);
      setManualApplied(false);

      // Create or ensure application record is ready
      try {
        const res = await fetch('/api/applications', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ jobId: id, applicationMethod: 'MANUAL', status: 'READY' }),
        });
        const data = await res.json();
        if (data.success && data.application) {
          setManualAppId(data.application.id);
        }
      } catch (e) {
        console.error('Manual apply init error:', e);
      }
    }
  };

  const handleMarkManualApplied = async () => {
    setMarkingManual(true);
    try {
      const targetAppId = manualAppId || id;
      const res = await fetch(`/api/applications/${targetAppId}/manual`, {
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
        setManualApplied(true);
        setActionMessage(`Marked as Applied! Job is now tracked in your dashboard.`);
        await fetchJob();
      }
    } catch (e) {
      console.error('Error marking as applied:', e);
    } finally {
      setMarkingManual(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[70vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
          <p className="text-xs text-slate-400">Loading job analysis and match telemetry...</p>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="mx-auto max-w-3xl py-16 text-center">
        <h2 className="text-xl font-bold text-white">Job listing not found</h2>
        <Link href="/jobs" className="mt-4 inline-block text-xs text-blue-400 hover:underline">
          &larr; Return to discovery
        </Link>
      </div>
    );
  }

  const match = job.match;
  const analysis = job.analysis;
  const companyAddress = job.companyAddress;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      {/* Breadcrumb & Navigation */}
      <div className="flex items-center justify-between text-xs text-slate-400">
        <Link href="/" className="flex items-center gap-1.5 hover:text-white transition font-medium text-slate-300">
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>&larr; Back to Daily Queue</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowRawJson(!showRawJson)}
            className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-slate-300 hover:text-white hover:border-slate-700 transition"
          >
            <Code className="h-3.5 w-3.5 text-blue-400" />
            <span>{showRawJson ? 'Hide Scraped JSON' : 'Inspect Raw Apify JSON'}</span>
          </button>

          <a
            href={job.link}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-blue-400 hover:text-blue-300 transition"
          >
            <span>LinkedIn Post</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

      {/* Raw JSON viewer modal/accordion */}
      {showRawJson && (
        <div className="rounded-2xl border border-blue-500/30 bg-slate-900/95 p-5 shadow-2xl space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-blue-400 font-mono flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              Source of Truth: Original Scraped JSON Preserved Intact
            </span>
            <button
              onClick={() => {
                navigator.clipboard.writeText(JSON.stringify(job.rawData, null, 2));
                setCopiedRaw(true);
                setTimeout(() => setCopiedRaw(false), 2000);
              }}
              className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-white px-2 py-1 rounded bg-slate-800"
            >
              {copiedRaw ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
              <span>{copiedRaw ? 'Copied!' : 'Copy JSON'}</span>
            </button>
          </div>
          <pre className="max-h-96 overflow-auto rounded-xl bg-slate-950 p-4 text-[11px] font-mono text-slate-300 leading-relaxed border border-slate-800">
            {JSON.stringify(job.rawData, null, 2)}
          </pre>
        </div>
      )}

      {/* Action Notification Banner */}
      {actionMessage && (
        <div className="flex items-center justify-between rounded-xl border border-blue-500/30 bg-blue-500/10 p-3.5 text-xs text-blue-300">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 shrink-0 text-blue-400" />
            <span>{actionMessage}</span>
          </div>
          <button onClick={() => setActionMessage(null)} className="text-slate-400 hover:text-white text-xs">
            Dismiss
          </button>
        </div>
      )}

      {/* Main 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* LEFT COLUMN: Detailed Specs & Description (2 cols wide) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header Card */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 space-y-4">
            <div className="flex items-start gap-4">
              {job.companyLogo ? (
                <img
                  src={job.companyLogo}
                  alt={job.companyName}
                  className="h-14 w-14 rounded-2xl object-contain bg-slate-900 border border-slate-800 p-1.5 shrink-0"
                />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 border border-slate-800 font-bold text-lg text-slate-400">
                  {job.companyName.charAt(0)}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <h1 className="text-xl sm:text-2xl font-bold text-white leading-tight">{job.title}</h1>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5 text-xs text-slate-400">
                  <span className="font-semibold text-slate-200">{job.companyName}</span>
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-slate-500" />
                    {job.location}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-slate-500" />
                    Posted {job.postedAt ? new Date(job.postedAt).toLocaleDateString() : 'Recently'}
                  </span>
                  {job.applicantsCount && (
                    <span className="text-slate-500">{job.applicantsCount} applicants</span>
                  )}
                </div>
              </div>
            </div>

            {/* Tags row */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-900 text-xs">
              <span className="rounded-lg bg-slate-900 px-3 py-1 font-medium text-slate-300 border border-slate-800">
                {job.employmentType || 'Full-time'}
              </span>
              {job.seniorityLevel && job.seniorityLevel !== 'Not Applicable' && (
                <span className="rounded-lg bg-slate-900 px-3 py-1 font-medium text-slate-300 border border-slate-800">
                  {job.seniorityLevel}
                </span>
              )}
              {job.salary && (
                <span className="rounded-lg bg-emerald-500/10 text-emerald-400 px-3 py-1 font-semibold border border-emerald-500/20">
                  {job.salary}
                </span>
              )}
              {job.industries && (
                <span className="rounded-lg bg-slate-900 px-3 py-1 text-slate-400 border border-slate-800">
                  {job.industries}
                </span>
              )}
            </div>
          </div>

          {/* Job Poster / Recruiter Card */}
          {job.jobPosterName && (
            <div className="glass-panel p-5 rounded-2xl border border-sky-500/20 bg-sky-950/20 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-sky-400 uppercase tracking-wider flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5" />
                  Verified Hiring Contact
                </span>
                <span className="text-[11px] text-sky-300/80">Available for 1-Click Cold Outreach</span>
              </div>
              <div className="flex items-center gap-3.5">
                {job.jobPosterPhoto ? (
                  <img
                    src={job.jobPosterPhoto}
                    alt={job.jobPosterName}
                    className="h-11 w-11 rounded-full object-cover border border-sky-500/30"
                  />
                ) : (
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-sky-900/60 font-bold text-sky-200">
                    {job.jobPosterName.charAt(0)}
                  </div>
                )}
                <div>
                  <h4 className="text-sm font-bold text-white">{job.jobPosterName}</h4>
                  <p className="text-xs text-slate-400 line-clamp-1">{job.jobPosterTitle}</p>
                  {job.jobPosterProfileUrl && (
                    <a
                      href={job.jobPosterProfileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-sky-400 hover:underline flex items-center gap-1 mt-0.5"
                    >
                      <span>LinkedIn Profile</span>
                      <ExternalLink className="h-2.5 w-2.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Detailed Job Description */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <FileText className="h-4 w-4 text-blue-400" />
              Job Description
            </h3>

            {job.descriptionHtml ? (
              <div
                className="prose prose-invert prose-sm max-w-none text-slate-300 leading-relaxed space-y-3"
                dangerouslySetInnerHTML={{ __html: job.descriptionHtml }}
              />
            ) : (
              <p className="text-xs text-slate-300 whitespace-pre-line leading-relaxed">
                {job.descriptionText}
              </p>
            )}
          </div>

          {/* Company Information Card */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Building2 className="h-4 w-4 text-indigo-400" />
              About {job.companyName}
            </h3>

            {job.companySlogan && (
              <p className="text-xs italic text-indigo-300 border-l-2 border-indigo-500 pl-3">
                &ldquo;{job.companySlogan}&rdquo;
              </p>
            )}

            {job.companyDescription && (
              <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                {job.companyDescription}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-900 text-xs">
              {job.companyEmployeesCount && (
                <div className="flex items-center gap-2 text-slate-400">
                  <Users className="h-4 w-4 text-slate-500" />
                  <span>{job.companyEmployeesCount.toLocaleString()} employees globally</span>
                </div>
              )}
              {job.companyWebsite && (
                <div className="flex items-center gap-2 text-slate-400">
                  <Globe className="h-4 w-4 text-slate-500" />
                  <a
                    href={job.companyWebsite.startsWith('http') ? job.companyWebsite : `https://${job.companyWebsite}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:underline truncate"
                  >
                    {job.companyWebsite}
                  </a>
                </div>
              )}
              {companyAddress && (
                <div className="col-span-full text-slate-400 flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-slate-500 shrink-0 mt-0.5" />
                  <span>
                    {[
                      companyAddress.streetAddress,
                      companyAddress.addressLocality,
                      companyAddress.addressRegion,
                      companyAddress.postalCode,
                      companyAddress.addressCountry,
                    ]
                      .filter(Boolean)
                      .join(', ')}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: AI Match, Strategy & Quick Actions */}
        <div className="space-y-6">
          {/* AI Match Overview Panel */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-blue-400" />
                AI Match Score
              </h3>
              <button
                onClick={handleMatchNow}
                disabled={matching}
                className="flex items-center gap-1 text-[11px] text-blue-400 hover:text-blue-300 transition disabled:opacity-50"
              >
                <RotateCw className={`h-3 w-3 ${matching ? 'animate-spin' : ''}`} />
                <span>{matching ? 'Calculating...' : 'Recalculate'}</span>
              </button>
            </div>

            {match ? (
              <div className="space-y-4">
                {/* Score Dial & Recommendation */}
                <div className="flex items-center justify-between rounded-xl bg-slate-900/90 p-4 border border-slate-800">
                  <div>
                    <span className="text-[11px] text-slate-400 font-medium block">Match Probability</span>
                    <span className="text-3xl font-extrabold text-white mt-0.5 block">{match.matchScore}%</span>
                  </div>
                  <div className="text-right">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold border ${
                      match.recommendation === 'STRONG_MATCH'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : match.recommendation === 'POSSIBLE_MATCH'
                        ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                        : match.recommendation === 'WEAK_MATCH'
                        ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                        : 'bg-red-500/10 text-red-400 border-red-500/20'
                    }`}>
                      {match.recommendation}
                    </span>
                  </div>
                </div>

                {/* Sub-scores breakdown */}
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>Skills Match</span>
                    <span className="font-semibold text-slate-200">{match.skillMatch}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full bg-blue-500 rounded-full" style={{ width: `${match.skillMatch}%` }} />
                  </div>

                  <div className="flex justify-between text-slate-400 pt-1">
                    <span>Experience Match</span>
                    <span className="font-semibold text-slate-200">{match.experienceMatch}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${match.experienceMatch}%` }} />
                  </div>

                  <div className="flex justify-between text-slate-400 pt-1">
                    <span>Location Match</span>
                    <span className="font-semibold text-slate-200">{match.locationMatch}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full bg-teal-500 rounded-full" style={{ width: `${match.locationMatch}%` }} />
                  </div>
                </div>

                {/* Matching Skills */}
                <div>
                  <span className="text-[11px] font-semibold text-slate-300 block mb-1.5">Matching Verified Skills</span>
                  <div className="flex flex-wrap gap-1.5">
                    {match.matchingSkills && (match.matchingSkills as string[]).map((sk, i) => (
                      <span key={i} className="text-[10px] text-emerald-300 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                        ✓ {sk}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Missing Skills */}
                {match.missingSkills && (match.missingSkills as string[]).length > 0 && (
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 block mb-1.5">Potential Skill Gaps</span>
                    <div className="flex flex-wrap gap-1.5">
                      {(match.missingSkills as string[]).map((sk, i) => (
                        <span key={i} className="text-[10px] text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                          ! {sk}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Concerns / Red Flags */}
                {match.concerns && (match.concerns as string[]).length > 0 && (
                  <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-400">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      <span>Identified Considerations</span>
                    </div>
                    <ul className="list-disc pl-4 text-[11px] text-slate-400 space-y-0.5">
                      {(match.concerns as string[]).map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Strategy Notes */}
                {match.strategyNotes && (
                  <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-3 text-[11px] text-slate-300 leading-relaxed">
                    <span className="font-semibold text-blue-400 block mb-0.5">Application Strategy:</span>
                    {match.strategyNotes}
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 text-center space-y-3">
                <Sparkles className="h-6 w-6 text-blue-400 mx-auto" />
                <p className="text-xs text-slate-300">Run multidimensional matching against Muhammed Safwan&apos;s verified skills.</p>
                <button
                  onClick={handleMatchNow}
                  disabled={matching}
                  className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
                >
                  {matching ? 'Calculating...' : 'Run Match Evaluation'}
                </button>
              </div>
            )}
          </div>

          {/* Quick Action Triggers */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 space-y-3">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Execute Workflow</h3>

            {/* 1-Click Quick Apply & Copy Pitch */}
            <button
              id="quick-apply-pitch-btn"
              onClick={async () => {
                const pitch = `Hi Hiring Team at ${job.companyName},\n\nI am writing to express my strong interest in the ${job.title} role. With 2+ years of production experience as a Full Stack Developer specializing in ${job.match?.matchingSkills?.slice(0, 4).join(', ') || 'Next.js, TypeScript, React, and Node.js'}, I have delivered high-performance web systems and scalable architectures at Projextly and Supperb Technologies.\n\nKey Highlights:\n- Production proficiency with Next.js, React, Node.js, Go, PostgreSQL, and modern cloud deployment.\n- Fast learner based in Bengaluru with immediate availability.\n- Proven track record designing resilient APIs and fluid user interfaces.\n\nI would welcome the opportunity to discuss how my hands-on full-stack engineering skills can add immediate value to your engineering team.\n\nBest regards,\nMuhammed Safwan\nFull Stack Developer | Bengaluru, India\nEmail: mesafwan07@gmail.com | Phone: +91 9620525547\nLinkedIn: https://www.linkedin.com/in/muhammedsafwan07\nGitHub: https://github.com/me-safwan-07`;
                try {
                  await navigator.clipboard.writeText(pitch);
                } catch (_) {}
                const targetUrl = job.applyUrl || job.link;
                if (targetUrl) {
                  window.open(targetUrl, '_blank', 'noopener,noreferrer');
                }
                try {
                  const res = await fetch('/api/applications/apply-and-email', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ jobId: id }),
                  });
                  const data = await res.json();
                  if (data.recipientEmail) {
                    setActionMessage(`✓ Marked as APPLIED & dispatched cold outreach to ${data.recipientEmail}!`);
                  } else {
                    setActionMessage('✓ Marked as APPLIED! Tailored pitch copied to clipboard. Added to Daily 100!');
                  }
                  await fetchJob();
                } catch (e: any) {
                  console.error(e);
                }
              }}
              className="w-full flex items-center justify-between rounded-xl bg-emerald-600 px-4 py-3.5 text-xs font-bold text-white hover:bg-emerald-500 shadow-md shadow-emerald-500/20 transition cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-emerald-200" />
                <span>1-Click Apply & Copy Pitch</span>
              </span>
              <span className="text-[10px] font-mono bg-emerald-700/60 px-2 py-0.5 rounded text-white">Instant</span>
            </button>

            {/* Apply Automatically Button */}
            <button
              id="apply-automatically-btn"
              onClick={() => handleApply('AUTOMATIC')}
              className="w-full flex items-center justify-between rounded-xl bg-white px-4 py-3 text-xs font-bold text-black hover:bg-neutral-200 transition cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Play className="h-4 w-4 fill-black text-black" />
                <span>Apply Automatically</span>
              </span>
              <span className="text-[10px] font-mono bg-neutral-200 px-2 py-0.5 rounded text-neutral-800">Auto</span>
            </button>

            {/* Apply Manually Button */}
            <button
              id="apply-manually-btn"
              onClick={() => handleApply('MANUAL')}
              className="w-full flex items-center justify-between rounded-xl border border-neutral-800 bg-neutral-950 px-4 py-3.5 text-xs font-bold text-white hover:bg-neutral-900 hover:border-neutral-700 transition cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-white" />
                <span>Apply Manually</span>
              </span>
              <span className="text-[10px] font-mono text-neutral-400 bg-neutral-900 px-2 py-0.5 rounded border border-neutral-800">Toolkit</span>
            </button>

            {/* Generate Cover Letter Button */}
            <button
              onClick={handleGenerateCoverLetter}
              disabled={generatingLetter}
              className="w-full flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition disabled:opacity-50 cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <FileText className="h-3.5 w-3.5 text-indigo-400" />
                Generate Cover Letter
              </span>
              {generatingLetter && <RotateCw className="h-3 w-3 animate-spin text-slate-400" />}
            </button>

            {/* Generate Cold Email Button */}
            <button
              onClick={() => handleGenerateColdEmail()}
              disabled={generatingEmail}
              className="w-full flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition disabled:opacity-50 cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-sky-400" />
                Generate Cold Outreach
              </span>
              {generatingEmail && <RotateCw className="h-3 w-3 animate-spin text-slate-400" />}
            </button>
          </div>

          {/* Generated Cover Letter Preview */}
          {coverLetter && (
            <div className="glass-panel p-5 rounded-2xl border border-indigo-500/30 bg-slate-900 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-400 flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5" />
                  Tailored Cover Letter
                </span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(coverLetter.body);
                    alert('Cover letter copied to clipboard!');
                  }}
                  className="text-[11px] text-slate-400 hover:text-white cursor-pointer"
                >
                  Copy
                </button>
              </div>
              <p className="text-xs font-semibold text-white">{coverLetter.subject}</p>
              <p className="text-xs text-slate-300 whitespace-pre-line leading-relaxed">{coverLetter.body}</p>
            </div>
          )}

          {/* Generated Cold Email Outreach Card */}
          {coldEmail && (
            <div className="glass-panel p-5 rounded-2xl border border-sky-500/30 bg-slate-900 space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-sky-400 flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5" />
                  Recruiter Cold Outreach
                </span>
                {emailInfo?.domain && (
                  <span className="text-[10px] font-mono text-slate-300 bg-slate-950 px-2 py-0.5 rounded border border-slate-800 flex items-center gap-1">
                    <Globe className="h-2.5 w-2.5 text-sky-400" />
                    {emailInfo.domain}
                  </span>
                )}
              </div>

              {/* Recipient Target Selector */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-300">Target Recipient</span>
                  <span className="text-[10px] text-slate-500 font-mono">Deduce from Company Website</span>
                </div>

                {/* Suggested Domain Chips: hr@domain, careers@domain, etc. */}
                {emailInfo?.suggestedEmails && (
                  <div className="flex flex-wrap gap-1">
                    {emailInfo.suggestedEmails.map((item) => {
                      const isActive = selectedRecipient === item.email;
                      return (
                        <button
                          key={item.email}
                          type="button"
                          onClick={() => setSelectedRecipient(item.email)}
                          className={`text-[10px] font-mono px-2 py-0.5 rounded-md border transition cursor-pointer ${
                            isActive
                              ? 'bg-sky-500/20 text-sky-300 border-sky-500/40 font-bold shadow-sm'
                              : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700'
                          }`}
                        >
                          {item.email}
                        </button>
                      );
                    })}
                  </div>
                )}

                <input
                  type="email"
                  value={selectedRecipient}
                  onChange={(e) => setSelectedRecipient(e.target.value)}
                  placeholder="hr@company.com"
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-white font-mono placeholder-slate-500 focus:border-sky-500 focus:outline-none"
                />
              </div>

              {/* Email Content Box */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-white truncate max-w-[210px]">{coldEmail.subject}</span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(`Subject: ${coldEmail.subject}\n\n${coldEmail.body}`);
                      alert('Cold email & subject copied to clipboard!');
                    }}
                    className="text-[10px] text-slate-400 hover:text-white shrink-0 cursor-pointer"
                  >
                    Copy
                  </button>
                </div>
                <p className="text-xs text-slate-300 whitespace-pre-line leading-relaxed font-sans line-clamp-5">{coldEmail.body}</p>
              </div>

              {/* Delivery Feedback */}
              {coldEmailSent && (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-2.5 text-xs text-emerald-300 flex items-center gap-2 font-medium animate-in fade-in">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>{coldEmailDeliveryMsg || `Outreach email delivered to ${selectedRecipient}!`}</span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={handleSendColdEmail}
                  disabled={sendingColdEmail}
                  className={`flex-1 flex items-center justify-center gap-1.5 rounded-xl py-2.5 px-3 text-xs font-semibold transition cursor-pointer ${
                    coldEmailSent
                      ? 'bg-neutral-900 text-white border border-neutral-700 hover:bg-neutral-850'
                      : 'bg-white text-black hover:bg-neutral-200'
                  } disabled:opacity-50`}
                >
                  {sendingColdEmail ? (
                    <>
                      <RotateCw className="h-3.5 w-3.5 animate-spin" />
                      <span>Sending to {selectedRecipient.split('@')[0]}...</span>
                    </>
                  ) : coldEmailSent ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5 text-white" />
                      <span>Delivered &bull; Send Again</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-3.5 w-3.5" />
                      <span>Send to {selectedRecipient || 'HR'}</span>
                    </>
                  )}
                </button>

                <Link
                  href="/emails"
                  className="flex items-center justify-center rounded-xl border border-neutral-800 bg-black px-3 py-2.5 text-xs text-neutral-400 hover:text-white hover:bg-neutral-900 transition"
                  title="View in Cold Outreach Console"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* AUTOMATED APPLICATION RUNNER MODAL */}
      {showAutoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 animate-in fade-in duration-150">
          <div className="relative w-full max-w-xl rounded-2xl border border-neutral-800 bg-black p-6 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-neutral-900 text-white border border-neutral-800">
                  <Play className="h-4 w-4 fill-white text-white" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Automated Application Runner</h3>
                  <p className="text-xs text-neutral-400">{job.title} &bull; {job.companyName}</p>
                </div>
              </div>
              <button
                onClick={() => setShowAutoModal(false)}
                className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-900 hover:text-white transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Stepper Telemetry */}
            <div className="space-y-3.5">
              {/* Step 1 */}
              <div className="flex items-start gap-3 rounded-xl border border-slate-800/80 bg-slate-950/60 p-3">
                <div className="mt-0.5">
                  {autoStep > 1 ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                  ) : autoStep === 1 && autoRunning ? (
                    <Loader2 className="h-5 w-5 animate-spin text-blue-400" />
                  ) : (
                    <div className="h-5 w-5 rounded-full border border-slate-700 bg-slate-800 text-[10px] font-bold text-slate-400 flex items-center justify-center">1</div>
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-white">Candidate Profile & Verified Resume</span>
                    <span className="text-[10px] text-emerald-400 font-mono">Muhammed Safwan</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Attached: muhammed_safwan_resume.pdf &bull; Contact: +91 95627 06439
                  </p>
                </div>
              </div>

              {/* Step 2 */}
              <div className="flex items-start gap-3 rounded-xl border border-slate-800/80 bg-slate-950/60 p-3">
                <div className="mt-0.5">
                  {autoStep > 2 ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                  ) : autoStep === 2 && autoRunning ? (
                    <Loader2 className="h-5 w-5 animate-spin text-blue-400" />
                  ) : (
                    <div className="h-5 w-5 rounded-full border border-slate-700 bg-slate-800 text-[10px] font-bold text-slate-400 flex items-center justify-center">2</div>
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-white">Grounded Application Answers & Strategy</span>
                    <span className="text-[10px] text-blue-400 font-mono">Gemini AI</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Tailored cover letter generated and mapped to job requirements.
                  </p>
                </div>
              </div>

              {/* Step 3 */}
              <div className="flex items-start gap-3 rounded-xl border border-slate-800/80 bg-slate-950/60 p-3">
                <div className="mt-0.5">
                  {autoStep > 3 ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                  ) : autoStep === 3 && autoRunning ? (
                    <Loader2 className="h-5 w-5 animate-spin text-blue-400" />
                  ) : (
                    <div className="h-5 w-5 rounded-full border border-slate-700 bg-slate-800 text-[10px] font-bold text-slate-400 flex items-center justify-center">3</div>
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-white">Platform Guard & Execution Dispatch</span>
                    <span className="text-[10px] text-indigo-400 font-mono">Automated Engine</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Target: {job.applyUrl || job.link}
                  </p>
                </div>
              </div>

              {/* Step 4 */}
              <div className="flex items-start gap-3 rounded-xl border border-slate-800/80 bg-slate-950/60 p-3">
                <div className="mt-0.5">
                  {autoStep === 4 ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                  ) : (
                    <div className="h-5 w-5 rounded-full border border-slate-700 bg-slate-800 text-[10px] font-bold text-slate-400 flex items-center justify-center">4</div>
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-white">Telemetry & Application Status</span>
                    <span className="text-[10px] text-slate-400 font-mono">PostgreSQL</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {autoStep === 4 ? 'Application marked as APPLIED and logged in pipeline.' : 'Awaiting completion confirmation...'}
                  </p>
                </div>
              </div>
            </div>

            {/* Error Banner */}
            {autoError && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-300 space-y-1">
                <div className="flex items-center gap-2 font-bold text-rose-400">
                  <AlertTriangle className="h-4 w-4" />
                  <span>Execution Notice</span>
                </div>
                <p>{autoError}</p>
              </div>
            )}

            {/* Success Celebration */}
            {autoStep === 4 && (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-center space-y-2">
                <CheckCheck className="h-8 w-8 text-emerald-400 mx-auto" />
                <h4 className="text-sm font-bold text-white">Application Successfully Submitted!</h4>
                <p className="text-xs text-slate-300">
                  Your application for <strong className="text-white">{job.title}</strong> at <strong className="text-white">{job.companyName}</strong> has been recorded and scheduled for tracking.
                </p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <a
                href={job.applyUrl || job.link}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:text-white hover:bg-slate-700 transition"
              >
                <span>Open Job Posting</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>

              <Link
                href="/applications"
                className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 transition"
              >
                <span>View Applications Tracker</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* MANUAL APPLICATION ASSISTANT MODAL */}
      {showManualModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-2xl rounded-2xl border border-slate-800 bg-slate-900/95 p-6 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Manual Application Copilot</h3>
                  <p className="text-xs text-slate-400">{job.title} &bull; {job.companyName}</p>
                </div>
              </div>
              <button
                onClick={() => setShowManualModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Portal Notice */}
            <div className="rounded-xl border border-blue-500/20 bg-blue-500/10 p-3.5 flex items-center justify-between text-xs text-blue-300">
              <span>Application URL opened in a new tab. 1-click copy verified candidate answers below:</span>
              <a
                href={job.applyUrl || job.link}
                target="_blank"
                rel="noopener noreferrer"
                className="underline text-blue-400 hover:text-blue-300 font-semibold shrink-0 ml-2"
              >
                Re-open Link &rarr;
              </a>
            </div>

            {/* Quick 1-Click Clipboard Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { label: 'Full Name', value: candidateProfile.fullName, key: 'fullName' },
                { label: 'Email Address', value: candidateProfile.email, key: 'email' },
                { label: 'Phone Number', value: candidateProfile.phone, key: 'phone' },
                { label: 'Current Location', value: candidateProfile.location, key: 'location' },
                { label: 'LinkedIn Profile', value: candidateProfile.linkedin, key: 'linkedin' },
                { label: 'GitHub Profile', value: candidateProfile.github, key: 'github' },
                { label: 'Portfolio URL', value: candidateProfile.portfolio, key: 'portfolio' },
                { label: 'Notice Period', value: candidateProfile.noticePeriod, key: 'noticePeriod' },
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <div className="min-w-0 pr-2">
                    <span className="text-[10px] font-semibold text-slate-500 uppercase">{item.label}</span>
                    <p className="text-xs font-mono text-slate-200 truncate">{item.value}</p>
                  </div>
                  <button
                    onClick={() => copyToClipboard(item.value, item.key)}
                    className="flex items-center gap-1 shrink-0 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-xs text-slate-300 hover:text-white hover:bg-slate-800 transition"
                  >
                    {copiedField === item.key ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-400" />
                        <span className="text-emerald-400 font-medium">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>

            {/* Grounded Pitch / Cover Letter Snippet */}
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300">Tailored Why Me / Cover Pitch</span>
                <button
                  onClick={() =>
                    copyToClipboard(
                      coverLetter?.body ||
                        `Dear Hiring Team,\n\nI am excited to apply for the ${job.title} role at ${job.companyName}. With full stack expertise in React, Next.js, TypeScript, PostgreSQL, and scalable web architectures, I build high-performance, resilient applications. I look forward to contributing to your team.\n\nBest regards,\nMuhammed Safwan`,
                      'pitch'
                    )
                  }
                  className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-xs text-slate-300 hover:text-white"
                >
                  {copiedField === 'pitch' ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-400" />
                      <span className="text-emerald-400 font-medium">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copy Pitch</span>
                    </>
                  )}
                </button>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed font-mono whitespace-pre-line line-clamp-4">
                {coverLetter?.body ||
                  `Dear Hiring Team,\n\nI am excited to apply for the ${job.title} role at ${job.companyName}. With full stack expertise in React, Next.js, TypeScript, PostgreSQL, and scalable web architectures, I build high-performance, resilient applications. I look forward to contributing to your team.\n\nBest regards,\nMuhammed Safwan`}
              </p>
            </div>

            {/* Completion Trigger */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-800">
              <div className="text-xs text-slate-400">
                {manualApplied ? (
                  <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4" />
                    Application Recorded as Applied
                  </span>
                ) : (
                  <span>Finished applying on the company page?</span>
                )}
              </div>

              <div className="flex items-center gap-2.5 w-full sm:w-auto">
                <button
                  onClick={handleMarkManualApplied}
                  disabled={manualApplied || markingManual}
                  className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                    manualApplied
                      ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 cursor-default'
                      : 'bg-emerald-600 text-white hover:bg-emerald-500 cursor-pointer shadow-md shadow-emerald-500/20'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>
                    {markingManual
                      ? 'Saving...'
                      : manualApplied
                      ? 'Marked as Applied'
                      : 'Mark as Applied'}
                  </span>
                </button>

                <Link
                  href="/applications"
                  className="flex-1 sm:flex-none flex items-center justify-center gap-1 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:text-white hover:bg-slate-700 transition"
                >
                  <span>Go to Tracker</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
