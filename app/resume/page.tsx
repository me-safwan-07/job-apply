'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  FileText,
  Upload,
  CheckCircle2,
  Sparkles,
  Download,
  Trash2,
  Star,
  FileCheck,
  Tag,
  Plus,
  Globe,
  ExternalLink,
  ShieldCheck,
  ArrowRight,
  Copy,
} from 'lucide-react';

export default function ResumesPage() {
  const [resumes, setResumes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedResume, setSelectedResume] = useState<any>(null);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [resumeName, setResumeName] = useState('Frontend Developer Resume');
  const [targetCategory, setTargetCategory] = useState('Frontend Engineer');
  const [uploading, setUploading] = useState(false);

  const fetchResumes = async () => {
    try {
      const res = await fetch('/api/resume');
      const data = await res.json();
      if (data.success) {
        setResumes(data.resumes);
        if (data.resumes.length > 0 && !selectedResume) {
          setSelectedResume(data.resumes[0]);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResumes();
  }, []);

  const handleCreateResume = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);

    try {
      const res = await fetch('/api/resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: resumeName,
          fileName: `${resumeName.toLowerCase().replace(/[^a-z0-9]/g, '_')}.pdf`,
          targetRoleCategory: targetCategory,
          rawText: selectedResume?.rawText || 'Verified Full Stack Developer Resume Content',
          isDefault: false,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setUploadModalOpen(false);
        await fetchResumes();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <FileText className="h-6 w-6 text-blue-500" />
            Resume Management & Profiles
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Store role-specific tailored resumes, extracted technical entities, and set default matching resumes.
          </p>
        </div>

        <button
          onClick={() => setUploadModalOpen(true)}
          className="flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-neutral-200 transition"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Role-Specific Resume</span>
        </button>
      </div>

      {/* Candidate Social Profiles & Verified Presence Bar */}
      <div className="glass-panel p-4 rounded-xl border border-neutral-800 bg-neutral-950 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-neutral-900 border border-neutral-800 font-bold text-white">
            MS
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-white">Muhammed Safwan</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-neutral-900 px-2 py-0.5 text-[10px] font-medium text-neutral-300 border border-neutral-800">
                <ShieldCheck className="h-3 w-3 text-neutral-400" /> Verified Profiles
              </span>
            </div>
            <span className="text-[11px] text-slate-400">Full Stack Developer &bull; Bengaluru, Karnataka, India</span>
          </div>
        </div>

        {/* Live Social Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {/* GitHub */}
          <a
            href="https://github.com/mesafwan"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950/80 hover:bg-slate-900 hover:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 transition"
          >
            <svg className="h-3.5 w-3.5 fill-current text-white" viewBox="0 0 24 24">
              <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
            </svg>
            <span>GitHub</span>
            <ExternalLink className="h-2.5 w-2.5 text-slate-500" />
          </a>

          {/* LinkedIn */}
          <a
            href="https://linkedin.com/in/muhammed-safwan"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-xl border border-blue-900/60 bg-blue-950/30 hover:bg-blue-900/40 hover:border-blue-700 px-3 py-1.5 text-xs font-medium text-blue-300 transition"
          >
            <svg className="h-3.5 w-3.5 fill-current text-blue-400" viewBox="0 0 24 24">
              <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
            </svg>
            <span>LinkedIn</span>
            <ExternalLink className="h-2.5 w-2.5 text-blue-400/60" />
          </a>

          {/* X (Twitter) */}
          <a
            href="https://x.com/mesafwan"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950/80 hover:bg-slate-900 hover:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 transition"
          >
            <svg className="h-3 w-3 fill-current text-white" viewBox="0 0 24 24">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
            <span>X</span>
            <ExternalLink className="h-2.5 w-2.5 text-slate-500" />
          </a>

          {/* Portfolio */}
          <a
            href="https://www.muhammadsafwan.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-xl border border-indigo-900/60 bg-indigo-950/30 hover:bg-indigo-900/40 hover:border-indigo-700 px-3 py-1.5 text-xs font-medium text-indigo-300 transition"
          >
            <Globe className="h-3.5 w-3.5 text-indigo-400" />
            <span>Portfolio</span>
            <ExternalLink className="h-2.5 w-2.5 text-indigo-400/60" />
          </a>

          {/* Full Social Page Link */}
          <Link
            href="/socials"
            className="flex items-center gap-1 rounded-xl bg-blue-600/15 hover:bg-blue-600/25 border border-blue-500/30 px-3 py-1.5 text-xs font-semibold text-blue-400 transition"
          >
            <span>Social Hub</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>

      {/* Main Grid: Left Resumes List, Right Extracted Viewer */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Column: Resumes List */}
        <div className="space-y-4">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Stored Resumes ({resumes.length})
          </div>

          <div className="space-y-3">
            {resumes.map((r) => {
              const isSelected = selectedResume?.id === r.id;
              return (
                <div
                  key={r.id}
                  onClick={() => setSelectedResume(r)}
                  className={`glass-panel p-4 rounded-xl border cursor-pointer transition ${
                    isSelected
                      ? 'border-blue-500/50 bg-blue-950/20'
                      : 'border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                        <FileText className="h-4 w-4 text-blue-400" />
                        {r.name}
                      </h4>
                      <span className="text-[11px] text-slate-400 block mt-0.5">{r.fileName}</span>
                    </div>

                    {r.isDefault && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400 border border-emerald-500/20">
                        <Star className="h-3 w-3 fill-emerald-400" />
                        Default
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between mt-3 text-[10px] text-slate-500 border-t border-slate-900 pt-2">
                    <span className="flex items-center gap-1 text-blue-400">
                      <Tag className="h-3 w-3" />
                      {r.targetRoleCategory || 'Full Stack'}
                    </span>
                    <span>{(r.fileSize / 1024).toFixed(1)} KB</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column (2 cols wide): Resume Text & Extracted Details */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-slate-800/80 space-y-5">
          {selectedResume ? (
            <>
              <div className="flex items-center justify-between border-b border-slate-900 pb-4">
                <div>
                  <h3 className="text-base font-bold text-white">{selectedResume.name}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Original File: <span className="font-mono text-slate-300">{selectedResume.fileName}</span> (Preserved Unmodified)
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20 flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Verified Extracted
                  </span>
                </div>
              </div>

              {/* Extracted Text Viewer */}
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                  Extracted Resume Content
                </span>
                <pre className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 text-xs font-mono text-slate-200 leading-relaxed max-h-[500px] overflow-auto whitespace-pre-wrap">
                  {selectedResume.rawText}
                </pre>
              </div>
            </>
          ) : (
            <div className="py-12 text-center text-slate-500 text-xs">Select a resume to preview.</div>
          )}
        </div>
      </div>

      {/* Add Resume Modal */}
      {uploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="glass-panel w-full max-w-md p-6 rounded-2xl border border-slate-800 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-white">Create Targeted Resume Variant</h3>
            <p className="text-xs text-slate-400">
              Create a named resume profile tailored for specific job families (e.g. Next.js, Frontend, Backend).
            </p>

            <form onSubmit={handleCreateResume} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Resume Name</label>
                <input
                  type="text"
                  required
                  value={resumeName}
                  onChange={(e) => setResumeName(e.target.value)}
                  className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Target Role Category</label>
                <input
                  type="text"
                  required
                  value={targetCategory}
                  onChange={(e) => setTargetCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setUploadModalOpen(false)}
                  className="px-4 py-2 text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
                >
                  {uploading ? 'Saving...' : 'Save Variant'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
