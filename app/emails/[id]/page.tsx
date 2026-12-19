'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { Mail, Send, ArrowLeft, CheckCircle2, Copy, Check, RotateCw, Globe } from 'lucide-react';
import { getCompanyEmailInfo } from '@/lib/utils/company-email';

export default function SingleEmailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [email, setEmail] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch('/api/emails')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          const found = data.emails.find((e: any) => e.id === id);
          if (found) {
            const emailInfo = getCompanyEmailInfo(found.job?.companyWebsite, found.companyName);
            setEmail({
              ...found,
              recipientEmail: found.recipientEmail || emailInfo.primaryEmail,
            });
          }
        }
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleSend = async () => {
    setSending(true);
    try {
      const res = await fetch('/api/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emailId: id, recipientEmail: email.recipientEmail }),
      });
      const data = await res.json();
      if (data.success) {
        setEmail({ ...email, status: 'SENT', recipientEmail: data.recipientEmail || email.recipientEmail });
        alert('Email sent successfully!');
      } else {
        alert(data.error || 'Failed to send email');
      }
    } catch (e: any) {
      alert(e.message);
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[70vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
      </div>
    );
  }

  if (!email) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <p className="text-white font-bold">Email not found</p>
        <Link href="/emails" className="text-xs text-blue-400 hover:underline mt-2 inline-block">
          &larr; Back to emails
        </Link>
      </div>
    );
  }

  const emailInfo = getCompanyEmailInfo(email.job?.companyWebsite, email.companyName);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 space-y-6">
      <Link href="/emails" className="flex items-center gap-1 text-xs text-slate-400 hover:text-white transition">
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Cold Outreach</span>
      </Link>

      <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 space-y-5">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-white">Outreach to {email.recipientName || 'Hiring Team'}</h1>
              {emailInfo.domain && (
                <span className="text-[10px] font-mono text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded border border-sky-500/20 flex items-center gap-1">
                  <Globe className="h-2.5 w-2.5" />
                  {emailInfo.domain}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5">{email.companyName} &bull; {email.job?.title || 'Open Position'}</p>
          </div>

          <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold border ${
            email.status === 'SENT' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-sky-500/10 text-sky-400 border-sky-500/20'
          }`}>
            {email.status}
          </span>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-medium text-slate-300">Recipient Email (Target Company)</label>
              <span className="text-[10px] text-slate-500 font-mono">Select hiring address pattern:</span>
            </div>

            {/* Suggested Email Chips */}
            <div className="flex flex-wrap gap-1.5 mb-2">
              {emailInfo.suggestedEmails.map((item) => {
                const isActive = email.recipientEmail === item.email;
                return (
                  <button
                    key={item.email}
                    type="button"
                    onClick={() => setEmail({ ...email, recipientEmail: item.email })}
                    className={`text-[10px] font-mono px-2 py-0.5 rounded-md border transition cursor-pointer ${
                      isActive
                        ? 'bg-sky-500/20 text-sky-300 border-sky-500/40 font-bold'
                        : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                    }`}
                  >
                    {item.email}
                  </button>
                );
              })}
            </div>

            <input
              type="email"
              value={email.recipientEmail || ''}
              onChange={(e) => setEmail({ ...email, recipientEmail: e.target.value })}
              placeholder="e.g. hr@company.com"
              className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2.5 text-xs text-white font-mono placeholder-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Subject</label>
            <input
              type="text"
              value={email.subject}
              onChange={(e) => setEmail({ ...email, subject: e.target.value })}
              className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2.5 text-xs text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Body</label>
            <textarea
              rows={10}
              value={email.body}
              onChange={(e) => setEmail({ ...email, body: e.target.value })}
              className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2.5 text-xs text-slate-200 leading-relaxed focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-slate-900">
          <button
            onClick={() => {
              navigator.clipboard.writeText(email.body);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
            className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-300 hover:text-white"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Message'}</span>
          </button>

          <button
            onClick={handleSend}
            disabled={sending || email.status === 'SENT'}
            className="flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-xs font-semibold text-white shadow-md shadow-sky-500/25 hover:bg-sky-500 transition disabled:opacity-50"
          >
            {sending ? <RotateCw className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
            <span>{email.status === 'SENT' ? 'Already Sent' : 'Approve & Send Email'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
