'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Settings, Cpu, Mail, Sliders, ShieldCheck } from 'lucide-react';

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const tabs = [
    { href: '/settings', label: 'General & Automation', icon: Sliders },
    { href: '/settings/ai', label: 'AI & Gemini Engine', icon: Cpu },
    { href: '/settings/email', label: 'Email & SMTP Providers', icon: Mail },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
          <Settings className="h-6 w-6 text-blue-500" />
          Platform Settings & Safety Controls
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Configure API credentials, automation thresholds, safety circuits, and notification pipelines.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800 text-xs gap-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = pathname === tab.href;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex items-center gap-2 border-b-2 py-3 px-4 font-semibold transition ${
                isActive
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>

      <div>{children}</div>
    </div>
  );
}
