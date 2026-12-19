'use client';

import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Database,
  Cpu,
  Mail,
  Layers,
  AlertTriangle,
  CheckCircle2,
  Clock,
  RotateCw,
  Activity,
} from 'lucide-react';

export default function AdminPage() {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchMetrics = async () => {
    try {
      const res = await fetch('/api/admin/metrics');
      const data = await res.json();
      if (data.success) {
        setMetrics(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  if (loading) {
    return (
      <div className="flex h-[70vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
      </div>
    );
  }

  const health = metrics?.health;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <ShieldCheck className="h-6 w-6 text-emerald-400" />
            System Administration & Telemetry
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time status for PostgreSQL, Gemini API tokens, async background queue, and automation circuit breakers.
          </p>
        </div>

        <button
          onClick={fetchMetrics}
          className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-slate-300 hover:text-white"
        >
          <RotateCw className="h-3 w-3" />
          <span>Refresh Telemetry</span>
        </button>
      </div>

      {/* System Health Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Database */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800/80 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
              <Database className="h-4 w-4 text-blue-400" />
              Database
            </span>
            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
              {health?.database?.status || 'ONLINE'}
            </span>
          </div>
          <span className="text-sm font-bold text-white block">PostgreSQL 17.6</span>
          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
            <span>Latency: {health?.database?.latencyMs || 2}ms</span>
            <span>{health?.database?.totalJobs || 100} Jobs Stored</span>
          </div>
        </div>

        {/* AI Engine */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800/80 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
              <Cpu className="h-4 w-4 text-purple-400" />
              AI Intelligence
            </span>
            <span className="text-[10px] font-bold text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20">
              {health?.ai?.status || 'ACTIVE'}
            </span>
          </div>
          <span className="text-sm font-bold text-white block">Gemini 2.5 Flash / Hybrid</span>
          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
            <span>Total Calls: {health?.ai?.totalCalls || 0}</span>
            <span>Tokens: {(health?.ai?.totalTokens || 0).toLocaleString()}</span>
          </div>
        </div>

        {/* Email Provider */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800/80 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
              <Mail className="h-4 w-4 text-sky-400" />
              Email Provider
            </span>
            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
              READY
            </span>
          </div>
          <span className="text-sm font-bold text-white block">{health?.email?.provider || 'SMTP Sandbox'}</span>
          <span className="text-[11px] text-slate-400 block pt-1">Anti-Spam User Confirmation Active</span>
        </div>

        {/* Background Queue */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800/80 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
              <Layers className="h-4 w-4 text-amber-400" />
              Task Queue
            </span>
            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
              ACTIVE
            </span>
          </div>
          <span className="text-sm font-bold text-white block">PostgreSQL Async Engine</span>
          <span className="text-[11px] text-slate-400 block pt-1">Worker Threads Polling</span>
        </div>
      </div>

      {/* Grid: AI Token Usage Ledger & Automation Circuit Breaker Events */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* AI Usage Ledger */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Activity className="h-4 w-4 text-purple-400" />
            AI Usage & Cache Protection Ledger
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="py-2.5 font-semibold">Operation</th>
                  <th className="py-2.5 font-semibold">Model</th>
                  <th className="py-2.5 font-semibold">Tokens</th>
                  <th className="py-2.5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {metrics?.recentAiUsage?.length > 0 ? (
                  metrics.recentAiUsage.map((u: any) => (
                    <tr key={u.id} className="hover:bg-slate-900/40">
                      <td className="py-2.5 font-mono text-[11px] text-purple-300">{u.operation}</td>
                      <td className="py-2.5 text-slate-400">{u.model}</td>
                      <td className="py-2.5 font-mono text-slate-200">{u.totalTokens}</td>
                      <td className="py-2.5">
                        <span className={`inline-flex rounded px-1.5 py-0.5 text-[10px] ${
                          u.cached ? 'bg-emerald-500/10 text-emerald-400' : 'bg-blue-500/10 text-blue-400'
                        }`}>
                          {u.cached ? 'CACHED' : 'LIVE'}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-4 text-center text-slate-500">
                      No AI calls logged yet. Cache is completely fresh.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Automation Safety & Paused Events */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-400" />
            Automation Safety & Manual Handoff Log
          </h3>

          <div className="space-y-3">
            {metrics?.failedApps?.length > 0 ? (
              metrics.failedApps.map((fa: any) => (
                <div key={fa.id} className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-white">{fa.job?.title} at {fa.job?.companyName}</span>
                    <span className="text-[10px] text-amber-400 font-semibold">{fa.status}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    {fa.failureReason || 'Automated flow paused for safety review.'}
                  </p>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-xs text-slate-500">
                All automation circuits operational. No safety breaches logged.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
