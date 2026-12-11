import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Mail,
  ArrowRight,
  MapPin,
  Phone,
  ShieldCheck,
  Globe,
  Share2,
  MessageSquare,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CATEGORIES } from '../data/mockData';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  const { showToast } = useApp();
  const [newsletterEmail, setNewsletterEmail] = useState('');

  const footerCategories = CATEGORIES.filter((c) => c !== 'All').slice(0, 6);

  const handleSubscribe = (e) => {
    e.preventDefault();
    const trimmed = newsletterEmail.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    showToast(`Subscribed ${trimmed} to weekly event drops!`, 'success');
    setNewsletterEmail('');
  };

  const handleInfoToast = (label) => {
    showToast(`${label} — Frontend demo preview.`, 'info');
  };

  return (
    <footer className="mt-16 border-t border-slate-200/80 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand & Summary */}
          <div className="lg:col-span-4">
            <Link to="/events" className="inline-flex items-center gap-2.5 group">
              <div className="gradient-vibrant flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
                <Sparkles className="h-5 w-5" />
              </div>
              <span className="text-xl font-bold tracking-tight text-slate-900">
                Pulse<span className="gradient-text">Stage</span>
              </span>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-600">
              Your modern destination to discover, book, and manage unforgettable live concerts,
              tech summits, workshops, and sporting experiences.
            </p>

            <div className="mt-5 space-y-2 text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-teal-600 shrink-0" />
                <span>548 Market St, San Francisco, CA 94104</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-sky-600 shrink-0" />
                <span>+1 (800) 555-0194 · Mon–Fri, 9am–6pm PT</span>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-2">
              {[
                { icon: Globe, label: 'Website' },
                { icon: Share2, label: 'Social Channels' },
                { icon: MessageSquare, label: 'Community Forum' },
              ].map(({ icon: Icon, label }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => handleInfoToast(label)}
                  aria-label={label}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition-all hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700"
                >
                  <Icon className="h-4 w-4" />
                </button>
              ))}
            </div>
          </div>

          {/* Explore Links */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  to="/events"
                  className="text-slate-600 transition-colors hover:text-teal-700"
                >
                  Discover Events
                </Link>
              </li>
              <li>
                <Link
                  to="/my-bookings"
                  className="text-slate-600 transition-colors hover:text-teal-700"
                >
                  My Bookings
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/events"
                  className="text-slate-600 transition-colors hover:text-teal-700"
                >
                  Organizer Console
                </Link>
              </li>
              <li>
                <Link
                  to="/login"
                  className="text-slate-600 transition-colors hover:text-teal-700"
                >
                  Sign In
                </Link>
              </li>
              <li>
                <Link
                  to="/register"
                  className="text-slate-600 transition-colors hover:text-teal-700"
                >
                  Create Account
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Categories
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {footerCategories.map((cat) => (
                <li key={cat}>
                  <Link
                    to={`/events?category=${encodeURIComponent(cat)}`}
                    className="text-slate-600 transition-colors hover:text-teal-700"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-4">
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-5">
              <h3 className="text-sm font-semibold text-slate-900">
                Get Weekly Event Drops
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Early access to trending concerts, tech summits, and curated local experiences.
              </p>

              <form onSubmit={handleSubscribe} className="mt-4 flex flex-col gap-2 sm:flex-row">
                <div className="relative flex-1">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500/30"
                  />
                </div>
                <button
                  type="submit"
                  className="gradient-primary inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium text-white shadow-sm transition-all hover:opacity-95 active:scale-[0.98]"
                >
                  <span>Subscribe</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              <div className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-500">
                <ShieldCheck className="h-3.5 w-3.5 text-teal-600 shrink-0" />
                <span>No spam. Unsubscribe anytime in one click.</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-200/80 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {CURRENT_YEAR} PulseStage Inc. All rights reserved.</p>

          <div className="flex flex-wrap items-center gap-5">
            {['Privacy Policy', 'Terms of Service', 'Help Center'].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => handleInfoToast(item)}
                className="transition-colors hover:text-slate-900"
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
