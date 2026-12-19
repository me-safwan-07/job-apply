'use client';

import React from 'react';
import {
  BarChart3,
  TrendingUp,
  MapPin,
  Code,
  PieChart,
  Target,
  ArrowUpRight,
  ShieldCheck,
} from 'lucide-react';

export default function AnalyticsPage() {
  const topTechnologies = [
    { name: 'React / Next.js', count: 54, percentage: 54 },
    { name: 'TypeScript / JavaScript', count: 78, percentage: 78 },
    { name: 'Node.js / Express', count: 42, percentage: 42 },
    { name: 'Python / FastAPI', count: 35, percentage: 35 },
    { name: 'PostgreSQL / SQL Server', count: 62, percentage: 62 },
    { name: 'Java / Spring Boot', count: 38, percentage: 38 },
    { name: '.NET / C#', count: 28, percentage: 28 },
    { name: 'AWS / Cloud Native', count: 59, percentage: 59 },
    { name: 'Docker / Kubernetes', count: 45, percentage: 45 },
  ];

  const locations = [
    { city: 'Bengaluru / Bangalore', count: 72, percentage: 72 },
    { city: 'Remote / Anywhere', count: 14, percentage: 14 },
    { city: 'Hyderabad', count: 6, percentage: 6 },
    { city: 'Chennai / Pune / Mumbai', count: 8, percentage: 8 },
  ];

  const funnel = [
    { stage: 'Scraped Jobs Ingested', count: 100, pct: '100%', color: 'bg-blue-600' },
    { stage: 'AI Matched (≥70%)', count: 32, pct: '32%', color: 'bg-indigo-600' },
    { stage: 'Applications Prepared', count: 12, pct: '12%', color: 'bg-purple-600' },
    { stage: 'Submitted to ATS', count: 6, pct: '6%', color: 'bg-teal-600' },
    { stage: 'Interviews & Next Rounds', count: 2, pct: '2%', color: 'bg-emerald-600' },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
          <BarChart3 className="h-6 w-6 text-blue-500" />
          Job Market & Application Intelligence
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Deep analytics extracted from the 100 scraped LinkedIn jobs and your application conversion funnel.
        </p>
      </div>

      {/* Conversion Funnel */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Target className="h-4 w-4 text-blue-400" />
            End-to-End Application Conversion Funnel
          </h3>
          <span className="text-xs text-emerald-400 font-semibold">33% Active Interview Yield</span>
        </div>

        <div className="space-y-3 pt-2">
          {funnel.map((step, idx) => (
            <div key={idx} className="space-y-1 text-xs">
              <div className="flex justify-between text-slate-300">
                <span className="font-medium">{step.stage}</span>
                <span className="text-slate-400">
                  {step.count} ({step.pct})
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-slate-900 overflow-hidden border border-slate-800">
                <div className={`h-full rounded-full ${step.color}`} style={{ width: step.pct }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Grid: Tech Stack Demand vs Location Distribution */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Technologies in Demand */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Code className="h-4 w-4 text-purple-400" />
            Top In-Demand Skills in Imported Dataset
          </h3>

          <div className="space-y-3 pt-1">
            {topTechnologies.map((tech, idx) => (
              <div key={idx} className="space-y-1 text-xs">
                <div className="flex justify-between text-slate-300">
                  <span>{tech.name}</span>
                  <span className="text-slate-400 font-mono">{tech.count}% of postings</span>
                </div>
                <div className="h-2 w-full rounded-full bg-neutral-900 overflow-hidden">
                  <div
                    className="h-full bg-white rounded-full"
                    style={{ width: `${tech.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Location Breakdown & Seniority */}
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <MapPin className="h-4 w-4 text-emerald-400" />
              Geographic Concentration
            </h3>

            <div className="space-y-3 pt-1">
              {locations.map((loc, idx) => (
                <div key={idx} className="space-y-1 text-xs">
                  <div className="flex justify-between text-slate-300">
                    <span>{loc.city}</span>
                    <span className="text-slate-400 font-mono">{loc.count}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-900 overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full"
                      style={{ width: `${loc.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Salary Intelligence */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Salary Transparency Index</h3>
              <span className="text-[10px] text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                5% Stated on LinkedIn
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              In this batch of 100 Indian tech listings, 95 postings withheld explicit pay ranges (&ldquo;Confidential&rdquo;). The stated salary bands range between <strong className="text-white">₹10 Lakhs to ₹35 Lakhs CTC</strong> for 3-8 year engineers.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
