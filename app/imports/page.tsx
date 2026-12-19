'use client';

import React, { useState, useEffect } from 'react';
import {
  UploadCloud,
  CheckCircle2,
  AlertTriangle,
  RotateCw,
  Layers,
  ArrowRight,
  Sparkles,
  Link as LinkIcon,
  FileCode,
  Zap,
  Globe,
  Database,
} from 'lucide-react';
import Link from 'next/link';

export default function JobImportPage() {
  const [activeTab, setActiveTab] = useState<'apify-sync' | 'file-upload' | 'paste-json'>('apify-sync');
  
  // Apify Direct Sync States
  const [datasetId, setDatasetId] = useState('');
  const [apiToken, setApiToken] = useState('');
  const [syncingApify, setSyncingApify] = useState(false);
  const [syncResult, setSyncResult] = useState<any>(null);

  // File & Text States
  const [jsonText, setJsonText] = useState('');
  const [uploading, setUploading] = useState(false);
  const [importSummary, setImportSummary] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Load saved Apify settings from localStorage
  useEffect(() => {
    try {
      const savedToken = localStorage.getItem('safwan_apify_token');
      const savedDataset = localStorage.getItem('safwan_apify_dataset');
      if (savedToken) setApiToken(savedToken);
      if (savedDataset) setDatasetId(savedDataset);
    } catch (_) {}
  }, []);

  // 1. Direct Apify Cloud Sync
  const handleApifySync = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!datasetId.trim()) {
      setErrorMsg('Please enter an Apify Dataset ID or full dataset URL.');
      return;
    }

    setSyncingApify(true);
    setErrorMsg(null);
    setSyncResult(null);

    // Persist credentials locally for Safwan's daily convenience
    try {
      localStorage.setItem('safwan_apify_dataset', datasetId.trim());
      if (apiToken.trim()) localStorage.setItem('safwan_apify_token', apiToken.trim());
    } catch (_) {}

    try {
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
        setSyncResult(data.summary);
      } else {
        setErrorMsg(data.error || 'Failed to sync with Apify dataset.');
      }
    } catch (err: any) {
      setErrorMsg(`Apify Sync Error: ${err.message}`);
    } finally {
      setSyncingApify(false);
    }
  };

  // 2. File Upload Handler
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setJsonText(content);
      setActiveTab('paste-json');
    };
    reader.readAsText(file);
  };

  // 3. Direct JSON Array Submit (from file or paste)
  const handleImportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jsonText.trim()) return;

    setUploading(true);
    setImportSummary(null);
    setErrorMsg(null);

    try {
      const parsed = JSON.parse(jsonText);
      const res = await fetch('/api/jobs/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobs: Array.isArray(parsed) ? parsed : [parsed],
          filename: `manual_apify_${new Date().toISOString().slice(0, 10)}.json`,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setImportSummary(data.summary);
        setJsonText('');
      } else {
        setErrorMsg(data.error || 'Import failed.');
      }
    } catch (err: any) {
      setErrorMsg(`Invalid JSON format: ${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-mono text-blue-400 mb-2">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Safwan&apos;s Daily Apify Feeder</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
          <UploadCloud className="h-6 w-6 text-blue-500" />
          Daily 100 Jobs Apify Ingestion
        </h1>
        <p className="text-xs text-neutral-400 mt-1">
          Give your daily 100 Apify scraped LinkedIn jobs. The engine normalizes all fields, removes duplicates, and automatically matches them to your Full Stack profile.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-neutral-800 text-xs">
        <button
          onClick={() => { setActiveTab('apify-sync'); setErrorMsg(null); }}
          className={`flex items-center gap-2 px-5 py-3 border-b-2 font-semibold transition ${
            activeTab === 'apify-sync'
              ? 'border-blue-500 text-white bg-blue-500/5'
              : 'border-transparent text-neutral-400 hover:text-white'
          }`}
        >
          <Globe className="h-4 w-4 text-blue-400" />
          1. 1-Click Apify Cloud Fetch (Recommended)
        </button>
        <button
          onClick={() => { setActiveTab('file-upload'); setErrorMsg(null); }}
          className={`flex items-center gap-2 px-5 py-3 border-b-2 font-semibold transition ${
            activeTab === 'file-upload'
              ? 'border-blue-500 text-white bg-blue-500/5'
              : 'border-transparent text-neutral-400 hover:text-white'
          }`}
        >
          <UploadCloud className="h-4 w-4 text-emerald-400" />
          2. Upload JSON File
        </button>
        <button
          onClick={() => { setActiveTab('paste-json'); setErrorMsg(null); }}
          className={`flex items-center gap-2 px-5 py-3 border-b-2 font-semibold transition ${
            activeTab === 'paste-json'
              ? 'border-blue-500 text-white bg-blue-500/5'
              : 'border-transparent text-neutral-400 hover:text-white'
          }`}
        >
          <FileCode className="h-4 w-4 text-purple-400" />
          3. Paste Raw JSON Text
        </button>
      </div>

      {/* Error Alert */}
      {errorMsg && (
        <div className="flex items-start gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-300">
          <AlertTriangle className="h-5 w-5 text-rose-400 shrink-0" />
          <div>
            <span className="font-semibold block text-rose-200">Import Issue</span>
            <span>{errorMsg}</span>
          </div>
        </div>
      )}

      {/* TAB 1: Apify Cloud Direct Sync */}
      {activeTab === 'apify-sync' && (
        <div className="glass-panel p-6 rounded-2xl border border-neutral-800 bg-neutral-950 space-y-5">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Zap className="h-4 w-4 text-yellow-400" />
              Direct Apify Dataset Sync
            </h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              No need to download 100 JSON items to your laptop. Enter your Apify Dataset ID or Dataset URL, click fetch, and all 100 jobs are imported and scored in seconds.
            </p>
          </div>

          <form onSubmit={handleApifySync} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1.5">
                Apify Dataset ID or URL <span className="text-rose-400">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={datasetId}
                  onChange={(e) => setDatasetId(e.target.value)}
                  placeholder="e.g. gD7vk8W3zQ9... or https://api.apify.com/v2/datasets/xyz/items"
                  className="w-full rounded-xl border border-neutral-800 bg-neutral-900/90 pl-10 pr-4 py-3 text-xs text-white placeholder-neutral-500 focus:border-blue-500 focus:outline-none"
                  required
                />
                <Database className="h-4 w-4 text-neutral-500 absolute left-3.5 top-3.5" />
              </div>
              <span className="text-[11px] text-neutral-500 block mt-1">
                Found on your Apify Console under <strong>Storage &rarr; Datasets &rarr; Dataset ID</strong> or your Actor run output URL.
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1.5">
                Apify API Token <span className="text-neutral-500 font-normal">(Optional if dataset is public)</span>
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={apiToken}
                  onChange={(e) => setApiToken(e.target.value)}
                  placeholder="e.g. apify_api_..."
                  className="w-full rounded-xl border border-neutral-800 bg-neutral-900/90 pl-10 pr-4 py-3 text-xs text-white placeholder-neutral-500 focus:border-blue-500 focus:outline-none font-mono"
                />
                <LinkIcon className="h-4 w-4 text-neutral-500 absolute left-3.5 top-3.5" />
              </div>
              <span className="text-[11px] text-neutral-500 block mt-1">
                Saved securely in your browser&apos;s localStorage so you never have to re-enter it.
              </span>
            </div>

            <button
              type="submit"
              disabled={syncingApify || !datasetId.trim()}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-xs font-semibold text-white shadow-lg shadow-blue-500/20 hover:bg-blue-500 transition disabled:opacity-50"
            >
              {syncingApify ? (
                <>
                  <RotateCw className="h-4 w-4 animate-spin" />
                  <span>Fetching & Scoring 100 Jobs from Apify...</span>
                </>
              ) : (
                <>
                  <Zap className="h-4 w-4 text-yellow-300" />
                  <span>Fetch & Auto-Score 100 Jobs</span>
                </>
              )}
            </button>
          </form>

          {/* Success Banner */}
          {syncResult && (
            <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-5 space-y-3">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <CheckCircle2 className="h-5 w-5" />
                <span>Apify Sync Complete!</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="bg-black/40 rounded-xl p-3 border border-emerald-500/20">
                  <span className="text-neutral-400 block text-[11px]">Received from Apify</span>
                  <span className="text-lg font-bold text-white">{syncResult.totalReceived}</span>
                </div>
                <div className="bg-black/40 rounded-xl p-3 border border-emerald-500/20">
                  <span className="text-emerald-400 block text-[11px]">New Jobs Added</span>
                  <span className="text-lg font-bold text-emerald-400">{syncResult.imported}</span>
                </div>
                <div className="bg-black/40 rounded-xl p-3 border border-emerald-500/20">
                  <span className="text-neutral-400 block text-[11px]">Duplicates Filtered</span>
                  <span className="text-lg font-bold text-neutral-300">{syncResult.duplicates}</span>
                </div>
                <div className="bg-black/40 rounded-xl p-3 border border-emerald-500/20">
                  <span className="text-blue-400 block text-[11px]">High Matches (80%+)</span>
                  <span className="text-lg font-bold text-blue-400">{syncResult.strongMatches}</span>
                </div>
              </div>

              <div className="pt-2">
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-xs font-semibold text-black hover:bg-neutral-200 transition"
                >
                  <span>Go to Daily Queue & Start Applying</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: File Upload */}
      {activeTab === 'file-upload' && (
        <div className="glass-panel p-6 rounded-2xl border border-neutral-800 bg-neutral-950 space-y-4">
          <div className="border-2 border-dashed border-neutral-800 rounded-2xl p-8 text-center hover:border-neutral-700 transition">
            <UploadCloud className="h-10 w-10 text-emerald-400 mx-auto mb-3" />
            <span className="text-sm font-semibold text-white block">
              Drag & Drop your Apify JSON file here
            </span>
            <span className="text-xs text-neutral-500 block mt-1">
              Exported dataset from Apify LinkedIn Scraper. Max file size: 50MB.
            </span>

            <label className="inline-block mt-4">
              <span className="rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-semibold px-5 py-2.5 cursor-pointer transition">
                Select .json file from your computer
              </span>
              <input
                type="file"
                accept=".json"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>
      )}

      {/* TAB 3: Paste JSON Text */}
      {activeTab === 'paste-json' && (
        <div className="glass-panel p-6 rounded-2xl border border-neutral-800 bg-neutral-950 space-y-4">
          <form onSubmit={handleImportSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1.5">
                Paste Apify JSON Array
              </label>
              <textarea
                rows={8}
                value={jsonText}
                onChange={(e) => setJsonText(e.target.value)}
                placeholder="Paste JSON array starting with [{ id: ..., title: ... }] here..."
                className="w-full rounded-xl border border-neutral-800 bg-neutral-900/90 p-4 text-xs font-mono text-neutral-300 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={uploading || !jsonText.trim()}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-xs font-semibold text-white shadow-md shadow-blue-500/20 hover:bg-blue-500 transition disabled:opacity-50"
            >
              {uploading ? (
                <>
                  <RotateCw className="h-3.5 w-3.5 animate-spin" />
                  <span>Importing & Scoring...</span>
                </>
              ) : (
                <>
                  <Layers className="h-3.5 w-3.5" />
                  <span>Import & Match JSON Jobs</span>
                </>
              )}
            </button>
          </form>

          {importSummary && (
            <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-5 space-y-3">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <CheckCircle2 className="h-5 w-5" />
                <span>Import Successful!</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="bg-black/40 rounded-xl p-3 border border-emerald-500/20">
                  <span className="text-neutral-400 block text-[11px]">Total Found</span>
                  <span className="text-lg font-bold text-white">{importSummary.totalFound}</span>
                </div>
                <div className="bg-black/40 rounded-xl p-3 border border-emerald-500/20">
                  <span className="text-emerald-400 block text-[11px]">New Added</span>
                  <span className="text-lg font-bold text-emerald-400">{importSummary.newJobs}</span>
                </div>
                <div className="bg-black/40 rounded-xl p-3 border border-emerald-500/20">
                  <span className="text-neutral-400 block text-[11px]">Duplicates Filtered</span>
                  <span className="text-lg font-bold text-neutral-300">{importSummary.duplicates}</span>
                </div>
                <div className="bg-black/40 rounded-xl p-3 border border-emerald-500/20">
                  <span className="text-blue-400 block text-[11px]">High Matches</span>
                  <span className="text-lg font-bold text-blue-400">{importSummary.strongMatches}</span>
                </div>
              </div>
              <div className="pt-2">
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-xs font-semibold text-black hover:bg-neutral-200 transition"
                >
                  <span>Go to Daily Queue</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
