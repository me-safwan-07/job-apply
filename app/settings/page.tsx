'use client';

import React, { useState, useEffect } from 'react';
import { Sliders, ShieldCheck, CheckCircle2, Save, RotateCw } from 'lucide-react';

export default function AutomationSettingsPage() {
  const [settings, setSettings] = useState<any>({
    autoJobAnalysis: true,
    autoMatching: true,
    autoApply: false,
    autoColdEmail: false,
    requireApproval: true,
    minMatchScoreToApply: 75,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.settings) {
          setSettings(data.settings);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (data.success) {
        setMsg('Automation policies saved successfully.');
        setTimeout(() => setMsg(null), 3000);
      }
    } catch (e: any) {
      alert(e.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-40 items-center justify-center">
        <RotateCw className="h-6 w-6 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-white">Automation Safety & Triggers</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Configure guardrails before Playwright browser automation or cold outreach are triggered.
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-blue-500/20 hover:bg-blue-500 disabled:opacity-50"
        >
          {saving ? <RotateCw className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3" />}
          <span>{saving ? 'Saving...' : 'Save Settings'}</span>
        </button>
      </div>

      {msg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-400">
          <CheckCircle2 className="h-4 w-4" />
          <span>{msg}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-5">
        {/* Toggle 1: Auto Analysis */}
        <div className="flex items-center justify-between p-3.5 rounded-xl border border-slate-800 bg-slate-900/60">
          <div>
            <span className="text-xs font-semibold text-white block">Automatic Job Analysis</span>
            <span className="text-[11px] text-slate-400 block mt-0.5">
              Automatically extract required skills, work mode, and eligibility requirements upon import.
            </span>
          </div>
          <input
            type="checkbox"
            checked={settings.autoJobAnalysis}
            onChange={(e) => setSettings({ ...settings, autoJobAnalysis: e.target.checked })}
            className="h-4 w-4 rounded border-slate-700 bg-slate-900 text-blue-600 focus:ring-0 cursor-pointer"
          />
        </div>

        {/* Toggle 2: Auto Matching */}
        <div className="flex items-center justify-between p-3.5 rounded-xl border border-slate-800 bg-slate-900/60">
          <div>
            <span className="text-xs font-semibold text-white block">Automatic Job Matching</span>
            <span className="text-[11px] text-slate-400 block mt-0.5">
              Score candidate profile against newly imported jobs using multidimensional algorithms.
            </span>
          </div>
          <input
            type="checkbox"
            checked={settings.autoMatching}
            onChange={(e) => setSettings({ ...settings, autoMatching: e.target.checked })}
            className="h-4 w-4 rounded border-slate-700 bg-slate-900 text-blue-600 focus:ring-0 cursor-pointer"
          />
        </div>

        {/* Toggle 3: Auto Apply */}
        <div className="flex items-center justify-between p-3.5 rounded-xl border border-slate-800 bg-slate-900/60">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-white">Automatic Application Submission</span>
              <span className="text-[10px] text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">
                Default: OFF
              </span>
            </div>
            <span className="text-[11px] text-slate-400 block mt-0.5">
              Allow Playwright to automatically submit ATS applications that exceed your match threshold.
            </span>
          </div>
          <input
            type="checkbox"
            checked={settings.autoApply}
            onChange={(e) => setSettings({ ...settings, autoApply: e.target.checked })}
            className="h-4 w-4 rounded border-slate-700 bg-slate-900 text-blue-600 focus:ring-0 cursor-pointer"
          />
        </div>

        {/* Toggle 4: Require Approval */}
        <div className="flex items-center justify-between p-3.5 rounded-xl border border-slate-800 bg-slate-900/60">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-white">Require Human Pre-Flight Approval</span>
              <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                Default: ON
              </span>
            </div>
            <span className="text-[11px] text-slate-400 block mt-0.5">
              Ensure you review filled information, answers, and cover letters before form submission.
            </span>
          </div>
          <input
            type="checkbox"
            checked={settings.requireApproval}
            onChange={(e) => setSettings({ ...settings, requireApproval: e.target.checked })}
            className="h-4 w-4 rounded border-slate-700 bg-slate-900 text-blue-600 focus:ring-0 cursor-pointer"
          />
        </div>

        {/* Minimum Match Score Slider */}
        <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/60 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-white">Minimum Match Score for Apply Strategy</span>
            <span className="font-bold text-blue-400 text-sm">{settings.minMatchScoreToApply}%</span>
          </div>
          <input
            type="range"
            min="50"
            max="95"
            step="5"
            value={settings.minMatchScoreToApply}
            onChange={(e) => setSettings({ ...settings, minMatchScoreToApply: parseInt(e.target.value, 10) })}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-600"
          />
          <span className="text-[10px] text-slate-400 block">
            Jobs below {settings.minMatchScoreToApply}% will be flagged as &ldquo;NEEDS_REVIEW&rdquo; or &ldquo;WEAK_MATCH&rdquo;.
        </div>
      </form>

      {/* Danger Zone: Clear All Data */}
      <div className="glass-panel p-6 rounded-2xl border border-rose-500/30 bg-rose-950/10 space-y-4">
        <div>
          <h3 className="text-sm font-bold text-rose-400">Clear All Jobs & Reset Data</h3>
          <p className="text-xs text-neutral-400 mt-0.5">
            Wipes all scraped jobs, application records, match scores, and import history from the database so you can start with a fresh Apify batch.
          </p>
        </div>

        <button
          type="button"
          onClick={async () => {
            if (confirm('Are you sure you want to delete ALL jobs and applications from the database? This cannot be undone.')) {
              try {
                const res = await fetch('/api/reset', { method: 'POST' });
                const data = await res.json();
                if (data.success) {
                  localStorage.removeItem('daily_applied_tracker');
                  window.dispatchEvent(new Event('daily_goal_updated'));
                  alert('All jobs and applications have been cleared!');
                  window.location.href = '/';
                }
              } catch (e: any) {
                alert(`Error: ${e.message}`);
              }
            }
          }}
          className="rounded-xl border border-rose-500/40 bg-rose-600/20 px-4 py-2.5 text-xs font-semibold text-rose-300 hover:bg-rose-600 hover:text-white transition"
        >
          Reset & Clear All Data
        </button>
      </div>
    </div>
  );
}
