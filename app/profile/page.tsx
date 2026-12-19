'use client';

import React, { useState, useEffect } from 'react';
import {
  User,
  Briefcase,
  Sliders,
  ShieldCheck,
  CheckCircle2,
  Save,
  RotateCw,
  Sparkles,
  MapPin,
  DollarSign,
  Plus,
  Trash2,
} from 'lucide-react';

export default function ProfilePage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'personal' | 'professional' | 'preferences'>('personal');
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/profile')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setProfile(data.profile);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setSaveMessage(null);
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile),
      });
      const data = await res.json();
      if (data.success) {
        setSaveMessage('Profile configuration saved and truth-grounding updated.');
        setTimeout(() => setSaveMessage(null), 3000);
      }
    } catch (e: any) {
      alert(e.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[70vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <User className="h-6 w-6 text-blue-500" />
            Candidate Profile & Grounded Truth
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            The single source of truth for all AI-generated application answers, cover letters, and matching scores.
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-md shadow-blue-500/20 hover:bg-blue-500 transition disabled:opacity-50"
        >
          {saving ? <RotateCw className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          <span>{saving ? 'Saving...' : 'Save Profile Changes'}</span>
        </button>
      </div>

      {saveMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-400">
          <CheckCircle2 className="h-4 w-4" />
          <span>{saveMessage}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-slate-800 text-xs">
        {[
          { key: 'personal', label: '1. Personal Information', icon: User },
          { key: 'professional', label: '2. Professional & Skills', icon: Briefcase },
          { key: 'preferences', label: '3. Job Preferences', icon: Sliders },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex items-center gap-2 border-b-2 py-3 px-5 font-semibold transition ${
                isActive
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Personal Information */}
      {activeTab === 'personal' && (
        <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Full Name</label>
              <input
                type="text"
                value={profile?.fullName || ''}
                onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Email</label>
              <input
                type="email"
                value={profile?.email || ''}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Phone</label>
              <input
                type="text"
                value={profile?.phone || ''}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Current Role</label>
              <input
                type="text"
                value={profile?.currentRole || ''}
                onChange={(e) => setProfile({ ...profile, currentRole: e.target.value })}
                className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Years of Experience</label>
              <input
                type="number"
                step="0.5"
                value={profile?.yearsOfExperience || 0}
                onChange={(e) => setProfile({ ...profile, yearsOfExperience: parseFloat(e.target.value) })}
                className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Notice Period (Days)</label>
              <input
                type="number"
                value={profile?.noticePeriodDays || 0}
                onChange={(e) => setProfile({ ...profile, noticePeriodDays: parseInt(e.target.value, 10) })}
                className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Location</label>
              <input
                type="text"
                value={profile?.location || ''}
                onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">LinkedIn URL</label>
              <input
                type="text"
                value={profile?.linkedinUrl || ''}
                onChange={(e) => setProfile({ ...profile, linkedinUrl: e.target.value })}
                className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">GitHub URL</label>
              <input
                type="text"
                value={profile?.githubUrl || ''}
                onChange={(e) => setProfile({ ...profile, githubUrl: e.target.value })}
                className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">X (formerly Twitter) URL</label>
              <input
                type="text"
                value={profile?.twitterUrl || ''}
                onChange={(e) => setProfile({ ...profile, twitterUrl: e.target.value })}
                placeholder="https://x.com/yourhandle"
                className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Portfolio Website URL</label>
              <input
                type="text"
                value={profile?.portfolioUrl || ''}
                onChange={(e) => setProfile({ ...profile, portfolioUrl: e.target.value })}
                placeholder="https://yourportfolio.dev"
                className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Social Profiles Hub Link Pill */}
          <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-white block">Dedicated Public Socials & Portfolio Hub</span>
              <span className="text-[11px] text-slate-400 block mt-0.5">
                Preview your shareable Linktree-style profile card with GitHub, LinkedIn, X, and live portfolio links.
              </span>
            </div>
            <a
              href="/socials"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-blue-500/20 hover:bg-blue-500 transition shrink-0"
            >
              <span>View Socials Page</span>
              <span className="text-blue-200">&rarr;</span>
            </a>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Professional Summary</label>
            <textarea
              rows={4}
              value={profile?.professionalSummary || ''}
              onChange={(e) => setProfile({ ...profile, professionalSummary: e.target.value })}
              className="w-full rounded-xl border border-slate-800 bg-slate-900 p-3 text-xs text-slate-200 leading-relaxed focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>
      )}

      {/* Tab 2: Professional & Skills */}
      {activeTab === 'professional' && (
        <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 space-y-6">
          {/* Skills Tag Cloud */}
          <div>
            <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
              Verified Technical Skills ({profile?.skills?.length || 0})
            </label>
            <div className="flex flex-wrap gap-2 rounded-xl border border-slate-800 bg-slate-900/60 p-4">
              {profile?.skills?.map((sk: string, idx: number) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 rounded-lg bg-blue-500/10 text-blue-300 border border-blue-500/20 px-2.5 py-1 text-xs"
                >
                  <span>{sk}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Projects Display */}
          <div>
            <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
              Verified Key Projects
            </label>
            <div className="space-y-3">
              {profile?.projects?.map((proj: any, i: number) => (
                <div key={i} className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 space-y-1.5">
                  <h4 className="text-xs font-bold text-white">{proj.name}</h4>
                  <p className="text-[11px] text-blue-400 font-mono">{proj.techStack}</p>
                  <ul className="list-disc pl-4 text-xs text-slate-400 space-y-0.5 pt-1">
                    {proj.highlights?.map((h: string, hi: number) => (
                      <li key={hi}>{h}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Work Experience */}
          <div>
            <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
              Verified Work History
            </label>
            <div className="space-y-3">
              {profile?.workExperience?.map((exp: any, i: number) => (
                <div key={i} className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 space-y-1.5">
                  <div className="flex justify-between items-start">
                    <h4 className="text-xs font-bold text-white">{exp.role} &bull; {exp.company}</h4>
                    <span className="text-[10px] text-slate-500">{exp.duration}</span>
                  </div>
                  <ul className="list-disc pl-4 text-xs text-slate-400 space-y-0.5 pt-1">
                    {exp.highlights?.map((h: string, hi: number) => (
                      <li key={hi}>{h}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Job Preferences */}
      {activeTab === 'preferences' && (
        <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Target Roles</label>
              <div className="rounded-xl border border-slate-800 bg-slate-900 p-3 flex flex-wrap gap-1.5">
                {profile?.targetRoles?.map((r: string, idx: number) => (
                  <span key={idx} className="rounded bg-slate-800 px-2 py-0.5 text-xs text-slate-300">
                    {r}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Target Locations</label>
              <div className="rounded-xl border border-slate-800 bg-slate-900 p-3 flex flex-wrap gap-1.5">
                {profile?.targetLocations?.map((loc: string, idx: number) => (
                  <span key={idx} className="rounded bg-slate-800 px-2 py-0.5 text-xs text-slate-300">
                    {loc}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Expected Salary (Annual)</label>
              <input
                type="text"
                value={profile?.expectedSalary || ''}
                onChange={(e) => setProfile({ ...profile, expectedSalary: e.target.value })}
                className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Work Mode</label>
              <select
                value={profile?.workMode || 'ANY'}
                onChange={(e) => setProfile({ ...profile, workMode: e.target.value })}
                className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
              >
                <option value="REMOTE">Remote</option>
                <option value="HYBRID">Hybrid</option>
                <option value="ONSITE">Onsite</option>
                <option value="ANY">Any Work Mode</option>
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
