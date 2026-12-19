'use client';

import React, { useState, useEffect } from 'react';
import {
  Target,
  Zap,
  Play,
  RotateCw,
  CheckCircle2,
  ExternalLink,
  ChevronRight,
  Sparkles,
  Layers,
  ArrowRight,
} from 'lucide-react';
import Link from 'next/link';

interface DailyGoalData {
  dailyTarget: number;
  appliedToday: number;
  automaticToday: number;
  manualToday: number;
  remainingToday: number;
  progressPercent: number;
  totalUnappliedJobs: number;
  strongMatchedJobs: number;
  isGoalAchieved: boolean;
}

export function DailyGoalTracker({ onApplied }: { onApplied?: () => void }) {
  const [goal, setGoal] = useState<DailyGoalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [applyingBatch, setApplyingBatch] = useState(false);
  const [batchStatus, setBatchStatus] = useState<string | null>(null);

  const fetchGoalData = async () => {
    try {
      const res = await fetch('/api/daily-goal');
      const data = await res.json();
      if (data.success) {
        setGoal(data);
      }
    } catch (e) {
      console.error('Failed to fetch daily goal:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoalData();
  }, []);

  const handleBatchApply = async (batchCount: number) => {
    if (applyingBatch) return;
    setApplyingBatch(true);
    setBatchStatus(`Queuing next ${batchCount} matched jobs...`);

    try {
      const res = await fetch('/api/applications/batch-apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ count: batchCount, method: 'AUTOMATIC' }),
      });

      const data = await res.json();
      if (data.success) {
        setBatchStatus(`✓ Successfully applied to ${data.batchSize} jobs!`);
        fetchGoalData();
        if (onApplied) onApplied();
      } else {
        setBatchStatus(data.message || 'Batch apply completed.');
      }
    } catch (err: any) {
      setBatchStatus(`Error: ${err.message}`);
    } finally {
      setTimeout(() => {
        setApplyingBatch(false);
        setBatchStatus(null);
      }, 3500);
    }
  };

  if (loading && !goal) {
    return (
      <div className="glass-panel p-6 rounded-2xl border border-neutral-800 bg-neutral-950 animate-pulse">
        <div className="h-6 w-48 bg-neutral-900 rounded mb-2"></div>
        <div className="h-3 w-full bg-neutral-900 rounded"></div>
      </div>
    );
  }

  const appliedToday = goal?.appliedToday || 0;
  const target = goal?.dailyTarget || 100;
  const percent = Math.min(100, Math.round((appliedToday / target) * 100));
  const remaining = Math.max(0, target - appliedToday);

  return (
    <div className="glass-panel p-6 sm:p-7 rounded-2xl border border-neutral-800 bg-neutral-950 space-y-5">
      {/* Header and Counters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-black font-bold">
              <Target className="h-4 w-4" />
            </span>
            <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
              Daily Target: 100 Applications
            </h2>
            {percent >= 100 ? (
              <span className="rounded-md bg-white text-black px-2 py-0.5 text-[10px] font-extrabold uppercase">
                Goal Hit! 🎉
              </span>
            ) : (
              <span className="rounded-md bg-neutral-900 border border-neutral-800 px-2 py-0.5 text-[10px] font-mono text-neutral-300">
                {remaining} left today
              </span>
            )}
          </div>
          <p className="text-xs text-neutral-400">
            Automate and accelerate submissions to hit your 100 daily application milestone across automatic & manual channels.
          </p>
        </div>

        {/* Current Total Stat Pill */}
        <div className="flex items-baseline gap-1.5 self-start sm:self-auto bg-black border border-neutral-800 px-4 py-2.5 rounded-xl">
          <span className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">{appliedToday}</span>
          <span className="text-xs font-semibold text-neutral-500">/ 100 applied</span>
        </div>
      </div>

      {/* High-Contrast Progress Bar */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs font-mono text-neutral-400">
          <span>Progress: {percent}%</span>
          <span className="flex gap-3">
            <span>Automatic: <strong className="text-white">{goal?.automaticToday || 0}</strong></span>
            <span>&bull;</span>
            <span>Manual / Ext: <strong className="text-white">{goal?.manualToday || 0}</strong></span>
          </span>
        </div>
        <div className="h-3 w-full rounded-full bg-neutral-900 overflow-hidden border border-neutral-800">
          <div
            className="h-full bg-white transition-all duration-500 rounded-full"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      {/* Batch Execution Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-neutral-900">
        <div className="flex flex-wrap items-center gap-2">
          {/* Auto-Apply Next 10 */}
          <button
            onClick={() => handleBatchApply(10)}
            disabled={applyingBatch || remaining === 0}
            className="flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-xs font-bold text-black hover:bg-neutral-200 disabled:opacity-50 transition"
          >
            {applyingBatch ? <RotateCw className="h-3.5 w-3.5 animate-spin" /> : <Zap className="h-3.5 w-3.5" />}
            <span>Auto-Apply Next 10</span>
          </button>

          {/* Auto-Apply Next 25 */}
          <button
            onClick={() => handleBatchApply(25)}
            disabled={applyingBatch || remaining === 0}
            className="flex items-center gap-1.5 rounded-lg border border-neutral-800 bg-black px-3.5 py-2 text-xs font-semibold text-white hover:bg-neutral-900 hover:border-neutral-700 disabled:opacity-50 transition"
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Auto-Apply Next 25</span>
          </button>

          {/* Speed Manual Queue */}
          <Link
            href="/jobs?unappliedOnly=true"
            className="flex items-center gap-1.5 rounded-lg border border-neutral-800 bg-neutral-900 px-3.5 py-2 text-xs font-medium text-neutral-300 hover:text-white hover:bg-neutral-850 transition"
          >
            <span>Review Unapplied ({goal?.totalUnappliedJobs || 0})</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        {/* Status Message */}
        {batchStatus && (
          <div className="text-xs font-medium text-neutral-300 flex items-center gap-1.5 bg-neutral-900 px-3 py-1.5 rounded-lg border border-neutral-800 animate-in fade-in">
            <CheckCircle2 className="h-3.5 w-3.5 text-white" />
            <span>{batchStatus}</span>
          </div>
        )}
      </div>
    </div>
  );
}
