'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Globe,
  Share2,
  Copy,
  Check,
  ExternalLink,
  ShieldCheck,
  Sparkles,
  MapPin,
  Mail,
  Phone,
  Code2,
  Layers,
  ArrowRight,
  User,
  Edit3,
  Save,
  RotateCw,
} from 'lucide-react';

export default function SocialsPage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  // Editable socials state
  const [github, setGithub] = useState('https://github.com/mesafwan');
  const [linkedin, setLinkedin] = useState('https://linkedin.com/in/muhammed-safwan');
  const [xTwitter, setXTwitter] = useState('https://x.com/mesafwan');
  const [portfolio, setPortfolio] = useState('https://www.muhammadsafwan.com');
  const [leetcode, setLeetcode] = useState('https://leetcode.com/safwan');

  useEffect(() => {
    fetch('/api/profile')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.profile) {
          setProfile(data.profile);
          if (data.profile.githubUrl) setGithub(data.profile.githubUrl);
          if (data.profile.linkedinUrl) setLinkedin(data.profile.linkedinUrl);
          if (data.profile.twitterUrl) setXTwitter(data.profile.twitterUrl);
          if (data.profile.portfolioUrl) setPortfolio(data.profile.portfolioUrl);
          if (data.profile.socialLinks?.leetcode) setLeetcode(data.profile.socialLinks.leetcode);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSaveSocials = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...profile,
          githubUrl: github,
          linkedinUrl: linkedin,
          twitterUrl: xTwitter,
          portfolioUrl: portfolio,
          socialLinks: {
            github,
            linkedin,
            x: xTwitter,
            portfolio,
            leetcode,
          },
        }),
      });
      const data = await res.json();
      if (data.success) {
        setProfile(data.profile);
        setIsEditing(false);
      }
    } catch (e: any) {
      alert(e.message);
    } finally {
      setSaving(false);
    }
  };

  const copyShareLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[70vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
      </div>
    );
  }

  const socialCards = [
    {
      title: 'GitHub',
      handle: github.replace('https://github.com/', '@'),
      url: github,
      description: 'Open source repositories, production full-stack Next.js code, and Hacktoberfest contributions.',
      badge: 'Code & Architecture',
      icon: (
        <svg className="h-6 w-6 fill-current text-white" viewBox="0 0 24 24">
          <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
        </svg>
      ),
    },
    {
      title: 'LinkedIn',
      handle: linkedin.replace('https://linkedin.com/in/', 'in/'),
      url: linkedin,
      description: 'Professional experience, verified projects at Projextly and Supperb, recommendations, and certifications.',
      badge: 'Verified Professional',
      icon: (
        <svg className="h-6 w-6 fill-current text-white" viewBox="0 0 24 24">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
        </svg>
      ),
    },
    {
      title: 'X (formerly Twitter)',
      handle: xTwitter.replace('https://x.com/', '@'),
      url: xTwitter,
      description: 'Thoughts on Next.js 16, AI engineering, agentic automation, TypeScript patterns, and modern web architectures.',
      badge: 'Tech & Community',
      icon: (
        <svg className="h-5 w-5 fill-current text-white" viewBox="0 0 24 24">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
    },
    {
      title: 'Live Portfolio',
      handle: portfolio.replace('https://', ''),
      url: portfolio,
      description: 'Interactive showcase of full-stack applications, interactive UI components, design systems, and case studies.',
      badge: 'Featured Showcase',
      icon: <Globe className="h-6 w-6 text-white" />,
    },
    {
      title: 'LeetCode',
      handle: leetcode.replace('https://leetcode.com/', ''),
      url: leetcode,
      description: 'Data structures, algorithm implementations, problem-solving track record, and system design solutions.',
      badge: 'Problem Solving',
      icon: <Code2 className="h-6 w-6 text-white" />,
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-8">
      {/* Profile Hero Banner */}
      <div className="glass-panel p-8 rounded-2xl border border-neutral-800 bg-neutral-950 relative">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left relative z-10">
          <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-neutral-900 border border-neutral-700 text-white font-bold text-2xl">
            MS
          </div>

          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                {profile?.fullName || 'Muhammed Safwan'}
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400 border border-emerald-500/20">
                <ShieldCheck className="h-3.5 w-3.5" />
                Verified Candidate
              </span>
            </div>

            <p className="text-sm font-semibold text-blue-400">
              {profile?.currentRole || 'Full Stack Developer'} &bull; 2.0 Years Experience
            </p>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-slate-400 pt-1">
              <span className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-slate-500" />
                {profile?.location || 'Bengaluru, Karnataka, India'}
              </span>
              <span className="flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-slate-500" />
                {profile?.email || 'mesafwan07@gmail.com'}
              </span>
              <span className="flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-slate-500" />
                {profile?.phone || '+91 9620525547'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:text-white hover:border-slate-700 transition"
            >
              <Edit3 className="h-3.5 w-3.5" />
              <span>{isEditing ? 'Cancel Editing' : 'Edit Socials'}</span>
            </button>

            <button
              onClick={copyShareLink}
              className="flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-xs font-semibold text-black hover:bg-neutral-200 transition"
            >
              {copiedLink ? <Check className="h-3.5 w-3.5 text-black" /> : <Share2 className="h-3.5 w-3.5" />}
              <span>{copiedLink ? 'Link Copied!' : 'Share Page'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Editing Drawer / Box */}
      {isEditing && (
        <div className="glass-panel p-6 rounded-xl border border-neutral-800 bg-neutral-950 space-y-4">
          <div className="flex items-center justify-between border-b border-neutral-900 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-neutral-400" />
              Update Your Social Handles & Links
            </h3>
            <button
              onClick={handleSaveSocials}
              disabled={saving}
              className="flex items-center gap-1.5 rounded-lg bg-white px-4 py-1.5 text-xs font-semibold text-black hover:bg-neutral-200 disabled:opacity-50 transition"
            >
              {saving ? <RotateCw className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3" />}
              <span>{saving ? 'Saving...' : 'Save Updates'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-400 mb-1 font-medium">GitHub URL</label>
              <input
                type="text"
                value={github}
                onChange={(e) => setGithub(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-white focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1 font-medium">LinkedIn URL</label>
              <input
                type="text"
                value={linkedin}
                onChange={(e) => setLinkedin(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-white focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1 font-medium">X (Twitter) URL</label>
              <input
                type="text"
                value={xTwitter}
                onChange={(e) => setXTwitter(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-white focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1 font-medium">Portfolio Website URL</label>
              <input
                type="text"
                value={portfolio}
                onChange={(e) => setPortfolio(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-white focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1 font-medium">LeetCode URL</label>
              <input
                type="text"
                value={leetcode}
                onChange={(e) => setLeetcode(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-white focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>
        </div>
      )}

      {/* Social Profiles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {socialCards.map((card, idx) => (
          <div
            key={idx}
            className="p-6 rounded-xl border border-neutral-800 bg-neutral-950 hover:border-neutral-700 transition flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-neutral-900 border border-neutral-800 text-white">
                    {card.icon}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">{card.title}</h3>
                    <span className="text-xs font-mono text-neutral-400 block">{card.handle}</span>
                  </div>
                </div>

                <span className="rounded-md bg-neutral-900 px-2 py-0.5 text-[10px] font-medium text-neutral-300 border border-neutral-800">
                  {card.badge}
                </span>
              </div>

              <p className="text-xs text-neutral-300 leading-relaxed font-sans">
                {card.description}
              </p>
            </div>

            <div className="pt-3 flex items-center justify-between border-t border-neutral-900">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(card.url);
                  alert(`${card.title} URL copied to clipboard!`);
                }}
                className="text-xs text-neutral-400 hover:text-white flex items-center gap-1.5 transition"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>Copy URL</span>
              </button>

              <a
                href={card.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-white text-black hover:bg-neutral-200 px-3 py-1.5 text-xs font-semibold transition"
              >
                <span>Visit Profile</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
