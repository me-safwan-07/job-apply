'use client';

import React, { useState } from 'react';
import { Cpu, ShieldCheck, CheckCircle2, Save, Key, AlertCircle } from 'lucide-react';

export default function AISettingsPage() {
  const [model, setModel] = useState('gemini-2.5-flash');
  const [temperature, setTemperature] = useState(0.2);
  const [maxTokens, setMaxTokens] = useState(2048);
  const [apiKey, setApiKey] = useState('');
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 space-y-6 max-w-3xl">
      <div>
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <Cpu className="h-4 w-4 text-blue-400" />
          Gemini AI Configuration & Free-Tier Protection
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          JobPilot AI uses Google Gemini 2.5 Flash for ultra-fast, structured reasoning with strict prompt guardrails.
        </p>
      </div>

      {saved && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-400">
          <CheckCircle2 className="h-4 w-4" />
          <span>AI configuration saved.</span>
        </div>
      )}

      {/* Free Tier Protection Notice */}
      <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-4 text-xs text-slate-300 space-y-1">
        <span className="font-semibold text-blue-400 flex items-center gap-1.5">
          <ShieldCheck className="h-4 w-4" />
          Zero-Cost Caching & Rate-Limit Safeguard Active
        </span>
        <p className="text-[11px] text-slate-400 leading-relaxed">
          Every job analysis, candidate match, and cover letter is cached locally in PostgreSQL. JobPilot AI never regenerates analyses for identical job IDs, preserving your quota.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">Gemini API Key</label>
          <div className="relative">
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Stored securely in .env (GEMINI_API_KEY)"
              className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <span className="text-[10px] text-slate-500 block mt-1">
            Never exposed to the browser. Leave blank to maintain currently configured server environment key.
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Default Model</label>
            <select
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
            >
              <option value="gemini-2.5-flash">Gemini 2.5 Flash (Recommended - Fast & Structured)</option>
              <option value="gemini-1.5-pro">Gemini 1.5 Pro (Deep Reasoning)</option>
              <option value="gemini-1.5-flash">Gemini 1.5 Flash (Standard)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Temperature ({temperature})</label>
            <input
              type="range"
              min="0.0"
              max="1.0"
              step="0.1"
              value={temperature}
              onChange={(e) => setTemperature(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-600 mt-2"
            />
            <span className="text-[10px] text-slate-500 block mt-1">Low temperature ensures strict factual grounding.</span>
          </div>
        </div>

        <button
          type="submit"
          className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-blue-500/20 hover:bg-blue-500 transition"
        >
          <Save className="h-3.5 w-3.5" />
          <span>Save AI Settings</span>
        </button>
      </form>
    </div>
  );
}
