'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Sparkles,
  Briefcase,
  FileText,
  Mail,
  User,
  UploadCloud,
  Settings,
  Menu,
  X,
  Target,
  PlusCircle,
} from 'lucide-react';

const NAV_ITEMS = [
  { href: '/', label: 'Daily Queue', icon: Briefcase },
  { href: '/imports', label: 'Apify Import', icon: UploadCloud },
  { href: '/applications', label: 'Applications', icon: FileText },
  { href: '/emails', label: 'Cold Emails', icon: Mail },
  { href: '/profile', label: 'My Profile', icon: User },
];

export function AppHeader() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dailyApplied, setDailyApplied] = useState(0);

  useEffect(() => {
    // Read daily applied count from localStorage or API
    const loadStats = () => {
      try {
        const stored = localStorage.getItem('daily_applied_tracker');
        if (stored) {
          const parsed = JSON.parse(stored);
          const today = new Date().toISOString().slice(0, 10);
          if (parsed.date === today) {
            setDailyApplied(parsed.appliedIds?.length || 0);
          }
        }
      } catch (_) {}
    };

    loadStats();
    window.addEventListener('storage', loadStats);
    window.addEventListener('daily_goal_updated', loadStats);
    return () => {
      window.removeEventListener('storage', loadStats);
      window.removeEventListener('daily_goal_updated', loadStats);
    };
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-neutral-800 bg-black/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2.5 sm:px-6">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white font-bold shadow-md shadow-blue-500/20 group-hover:bg-blue-500 transition">
              <Sparkles className="h-4.5 w-4.5" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold tracking-tight text-white leading-none">JobPilot</span>
              <span className="text-[10px] text-blue-400 font-mono mt-0.5">Safwan&apos;s Cockpit</span>
            </div>
          </Link>

          {/* Desktop Navigation - Clean & Focused */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === '/'
                  ? pathname === '/' || pathname.startsWith('/jobs')
                  : pathname === item.href || pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    isActive
                      ? 'bg-neutral-900 text-white font-semibold border border-neutral-700 shadow-sm'
                      : 'text-neutral-400 hover:bg-neutral-900/60 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right side Profile & Quick Apify Import Action */}
        <div className="flex items-center gap-2.5">
          {/* Daily 100 Target Pill */}
          <Link
            href="/"
            className="hidden sm:flex items-center gap-1.5 rounded-full border border-neutral-800 bg-neutral-950 px-3 py-1 text-xs text-neutral-300 hover:border-neutral-700 transition"
            title="Today's Applications Progress"
          >
            <Target className="h-3.5 w-3.5 text-blue-400" />
            <span className="font-mono font-bold text-white">{dailyApplied}</span>
            <span className="text-neutral-500">/ 100 applied</span>
          </Link>

          {/* Quick Import Button */}
          <Link
            href="/imports"
            className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm shadow-blue-500/20 hover:bg-blue-500 transition"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Import 100 Jobs</span>
            <span className="sm:hidden">Import</span>
          </Link>

          {/* Settings */}
          <Link
            href="/settings"
            className="hidden sm:flex items-center justify-center h-8 w-8 rounded-lg border border-neutral-800 bg-neutral-950 text-neutral-400 hover:text-white hover:border-neutral-700 transition"
            title="Settings"
          >
            <Settings className="h-4 w-4" />
          </Link>

          {/* User Profile */}
          <Link
            href="/profile"
            className="flex items-center gap-2 rounded-full border border-neutral-800 bg-neutral-950 py-1 pl-1 pr-2.5 hover:border-neutral-700 transition"
          >
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-950 text-[10px] font-bold text-blue-300 uppercase border border-blue-800">
              MS
            </div>
            <span className="text-xs font-semibold text-white leading-tight hidden lg:inline">Safwan</span>
          </Link>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="flex md:hidden items-center justify-center h-8 w-8 rounded-lg border border-neutral-800 bg-neutral-950 text-neutral-400 hover:text-white"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-neutral-800 bg-black px-4 py-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === '/'
                ? pathname === '/' || pathname.startsWith('/jobs')
                : pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium ${
                  isActive ? 'bg-neutral-900 text-white font-semibold' : 'text-neutral-400 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
          <div className="pt-2 border-t border-neutral-800 flex justify-between items-center text-xs text-neutral-400 px-3">
            <span>Today&apos;s Target:</span>
            <span className="font-mono font-bold text-white">{dailyApplied} / 100 Applied</span>
          </div>
        </div>
      )}
    </header>
  );
}
