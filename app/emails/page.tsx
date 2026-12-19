'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Mail,
  Send,
  Sparkles,
  ArrowUpRight,
  User,
  Building2,
  CheckCircle2,
  Clock,
  AlertTriangle,
  RotateCw,
  Plus,
  Globe,
} from 'lucide-react';
import { getCompanyEmailInfo } from '@/lib/utils/company-email';

export default function ColdEmailsPage() {
  const [emails, setEmails] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [sendingId, setSendingId] = useState<string | null>(null);
  const [sendSuccessId, setSendSuccessId] = useState<string | null>(null);
  const [recipientOverrides, setRecipientOverrides] = useState<Record<string, string>>({});

  const fetchEmails = async () => {
    try {
      const res = await fetch('/api/emails');
      const data = await res.json();
      if (data.success) {
        setEmails(data.emails);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmails();
  }, []);

  const handleSendEmail = async (emailId: string, targetRecipient?: string) => {
    setSendingId(emailId);
    try {
      const res = await fetch('/api/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emailId, recipientEmail: targetRecipient }),
      });
      const data = await res.json();
      if (data.success) {
        setSendSuccessId(emailId);
        await fetchEmails();
      } else {
        alert(data.error || 'Failed to send email');
      }
    } catch (e: any) {
      alert(e.message);
    } finally {
      setSendingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <Mail className="h-6 w-6 text-sky-400" />
            Recruiter Cold Outreach Console
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Personalized, concise outreach directly targeting verified hiring managers and talent acquisition leaders.
          </p>
        </div>

        <Link
          href="/jobs"
          className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-blue-500/20 hover:bg-blue-500 transition"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Generate from Scraped Job</span>
        </Link>
      </div>

      {/* Safety Notice */}
      <div className="rounded-xl border border-sky-500/20 bg-sky-500/5 p-4 flex items-center justify-between text-xs text-slate-300">
        <div className="flex items-center gap-2.5">
          <CheckCircle2 className="h-4 w-4 text-sky-400 shrink-0" />
          <span>
            <strong>Anti-Spam Safety:</strong> Emails are never sent automatically without your explicit action. Recruiter addresses are verified or left for manual confirmation.
          </span>
        </div>
        <Link href="/settings/email" className="text-sky-400 hover:underline font-medium text-xs whitespace-nowrap">
          Provider Settings &rarr;
        </Link>
      </div>

      {/* Emails Grid / List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="glass-panel h-60 rounded-2xl p-6 animate-pulse border border-slate-800/80" />
          ))
        ) : emails.length === 0 ? (
          <div className="col-span-full glass-panel rounded-2xl p-12 text-center border border-slate-800/80">
            <Mail className="h-10 w-10 text-slate-600 mx-auto mb-3" />
            <h3 className="text-base font-bold text-white">No cold emails generated yet</h3>
            <p className="text-xs text-slate-400 mt-1">
              Navigate to any job with a verified recruiter to generate tailored outreach.
            </p>
            <Link
              href="/jobs"
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Browse Jobs
            </Link>
          </div>
        ) : (
          emails.map((item) => {
            const emailInfo = getCompanyEmailInfo(item.job?.companyWebsite, item.companyName);
            const currentRecipient = recipientOverrides[item.id] || item.recipientEmail || emailInfo.primaryEmail;

            return (
              <div
                key={item.id}
                className="glass-panel rounded-2xl p-5 flex flex-col justify-between border border-slate-800/80 glass-card-hover"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-bold text-slate-400">{item.companyName}</span>
                        {emailInfo.domain && (
                          <span className="text-[9px] font-mono text-sky-400 bg-sky-500/10 px-1.5 py-0.2 rounded border border-sky-500/20">
                            {emailInfo.domain}
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-bold text-white line-clamp-1">{item.recipientName || 'Hiring Team'}</h3>
                      {item.recipientTitle && (
                        <span className="text-[10px] text-slate-400 line-clamp-1">{item.recipientTitle}</span>
                      )}
                    </div>

                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-semibold border shrink-0 ${
                        item.status === 'SENT'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          : item.status === 'FAILED'
                          ? 'bg-red-500/10 text-red-400 border-red-500/20'
                          : 'bg-sky-500/10 text-sky-400 border-sky-500/20'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>

                  <div className="text-xs text-slate-400 border-t border-slate-900 pt-2">
                    <span className="font-semibold text-slate-300 block mb-0.5 truncate">Subject: {item.subject}</span>
                    <p className="text-[11px] text-slate-300/90 line-clamp-3 leading-relaxed font-sans mt-1">
                      {item.body}
                    </p>
                  </div>

                  {/* Recipient Target Selector */}
                  <div className="text-[11px] text-slate-400 pt-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 text-[10px]">Target Recipient:</span>
                      <span className="text-slate-300 font-mono text-[10px] font-semibold">{currentRecipient}</span>
                    </div>

                    {item.status !== 'SENT' && (
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {[`hr@${emailInfo.domain}`, `careers@${emailInfo.domain}`, `jobs@${emailInfo.domain}`].map((suggested) => (
                          <button
                            key={suggested}
                            type="button"
                            onClick={() => setRecipientOverrides((prev) => ({ ...prev, [item.id]: suggested }))}
                            className={`text-[9px] font-mono px-1.5 py-0.5 rounded border transition cursor-pointer ${
                              currentRecipient === suggested
                                ? 'bg-sky-500/20 text-sky-300 border-sky-500/40 font-bold'
                                : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                            }`}
                          >
                            {suggested}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom Send / Review Button */}
                <div className="mt-4 pt-3 border-t border-slate-900 flex items-center justify-between gap-2">
                  <Link
                    href={`/emails/${item.id}`}
                    className="text-xs text-slate-400 hover:text-white transition"
                  >
                    Edit Draft
                  </Link>

                  {item.status !== 'SENT' ? (
                    <button
                      onClick={() => handleSendEmail(item.id, currentRecipient)}
                      disabled={sendingId === item.id}
                      className="flex items-center gap-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm shadow-sky-500/20 transition disabled:opacity-50 cursor-pointer"
                    >
                      {sendingId === item.id ? (
                        <>
                          <RotateCw className="h-3 w-3 animate-spin" />
                          <span>Sending...</span>
                        </>
                      ) : (
                        <>
                          <Send className="h-3 w-3" />
                          <span>Send to {currentRecipient.split('@')[0]}</span>
                        </>
                      )}
                    </button>
                  ) : (
                    <span className="flex items-center gap-1 text-xs text-emerald-400 font-medium">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Delivered
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
