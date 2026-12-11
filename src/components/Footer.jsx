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
  Compass,
  Ticket,
  LayoutDashboard,
  LogIn,
  UserPlus,
  Music,
  Cpu,
  Briefcase,
  Trophy,
  Film,
  Wrench,
  Layers,
  Lock,
  FileText,
  LifeBuoy,
  Crown,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CATEGORIES } from '../data/mockData';

const CURRENT_YEAR = new Date().getFullYear();

const CATEGORY_ICONS = {
  Music,
  Technology: Cpu,
  Business: Briefcase,
  Sports: Trophy,
  Entertainment: Film,
  Workshops: Wrench,
  Other: Layers,
};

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
    showToast(`Subscribed ${trimmed} to VIP weekly event drops!`, 'success');
    setNewsletterEmail('');
  };

  const handleInfoToast = (label) => {
    showToast(`${label} — Frontend demo preview.`, 'info');
  };

  return (
    <footer className="relative mt-14 sm:mt-20 overflow-hidden gradient-luxury-footer text-slate-100 border-t border-white/15">
      {/* Decorative colorful ambient glows */}
      <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-teal-400/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-10 h-80 w-80 rounded-full bg-rose-400/15 blur-3xl" />
      <div className="pointer-events-none absolute top-1/2 left-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-300/10 blur-3xl" />

      {/* Top colorful accent bar */}
      <div className="h-1 w-full bg-gradient-to-r from-teal-400 via-amber-400 to-rose-400" />

      <div className="relative mx-auto max-w-7xl px-4 py-10 sm:py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-8 sm:gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand & Summary */}
          <div className="lg:col-span-4">
            <Link to="/events" className="inline-flex items-center gap-3 group">
              <div className="gradient-coral flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-sm ring-1 ring-white/25 transition-transform duration-200 group-hover:scale-105">
                <Sparkles className="h-5 w-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold tracking-tight text-white">
                  Pulse<span className="text-amber-300">Stage</span>
                </span>
                <span className="text-[10px] font-medium uppercase tracking-widest text-teal-200/80">
                  Premier Live Experiences
                </span>
              </div>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-200/85">
              Curated concerts, global tech summits, VIP sporting nights, and hands-on workshops —
              with instant digital passes and seamless seat reservations.
            </p>

            <div className="mt-5 space-y-2.5 text-xs text-slate-200/80">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/10 text-teal-300">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                </span>
                <span className="break-words min-w-0">548 Market St, San Francisco, CA 94104</span>
              </div>
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/10 text-amber-300">
                  <Phone className="h-3.5 w-3.5 shrink-0" />
                </span>
                <span className="break-words min-w-0">+1 (800) 555-0194 · Concierge Support</span>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-2.5">
              {[
                { icon: Globe, label: 'Global Portal' },
                { icon: Share2, label: 'Share PulseStage' },
                { icon: MessageSquare, label: 'Live Community' },
              ].map(({ icon: Icon, label }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => handleInfoToast(label)}
                  aria-label={label}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white transition-all hover:border-amber-300/60 hover:bg-white/20 hover:text-amber-200 cursor-pointer"
                >
                  <Icon className="h-4 w-4" />
                </button>
              ))}
            </div>
          </div>

          {/* Platform Links with Icons */}
          <div className="lg:col-span-2">
            <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
              <Compass className="h-3.5 w-3.5" />
              Platform
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              {[
                { to: '/events', label: 'Discover Events', icon: Sparkles },
                { to: '/my-bookings', label: 'My Bookings', icon: Ticket },
                { to: '/admin/events', label: 'Admin Console', icon: LayoutDashboard },
                { to: '/login', label: 'Sign In', icon: LogIn },
                { to: '/register', label: 'Create Account', icon: UserPlus },
              ].map(({ to, label, icon: Icon }) => (
                <li key={to}>
                  <Link
                    to={to}
                    className="group inline-flex items-center gap-2 text-slate-200/85 transition-colors hover:text-white"
                  >
                    <Icon className="h-3.5 w-3.5 text-teal-300 transition-transform group-hover:scale-110" />
                    <span>{label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories with Icons */}
          <div className="lg:col-span-2">
            <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
              <Layers className="h-3.5 w-3.5" />
              Categories
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              {footerCategories.map((cat) => {
                const Icon = CATEGORY_ICONS[cat] || Layers;
                return (
                  <li key={cat}>
                    <Link
                      to={`/events?category=${encodeURIComponent(cat)}`}
                      className="group inline-flex items-center gap-2 text-slate-200/85 transition-colors hover:text-white"
                    >
                      <Icon className="h-3.5 w-3.5 text-rose-300 transition-transform group-hover:scale-110" />
                      <span>{cat}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* VIP Newsletter Card */}
          <div className="lg:col-span-4">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-5 sm:p-6 backdrop-blur-md">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-amber-400/15 px-2.5 py-0.5 text-[11px] font-medium text-amber-200">
                <Crown className="h-3 w-3" />
                VIP Early Access
              </div>
              <h3 className="mt-2.5 text-base font-semibold text-white">
                Get Weekly Event Drops
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-200/80">
                Receive curated invitations to trending concerts, tech summits, and limited-seat
                experiences.
              </p>

              <form onSubmit={handleSubscribe} className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                <div className="relative flex-1 min-w-0">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-300" />
                  <input
                    type="email"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full min-h-[44px] rounded-lg border border-white/20 bg-white/15 py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-slate-300/75 focus:border-amber-300 focus:outline-none focus:ring-1 focus:ring-amber-300/40"
                  />
                </div>
                <button
                  type="submit"
                  className="gradient-coral w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:opacity-95 active:scale-[0.98] cursor-pointer shrink-0"
                >
                  <span>Join</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              <div className="mt-3.5 flex items-center gap-2 text-[11px] text-teal-200/90">
                <ShieldCheck className="h-3.5 w-3.5 text-teal-300 shrink-0" />
                <span>Verified events only. Unsubscribe anytime.</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar with Icons */}
        <div className="mt-10 sm:mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-6 text-xs text-slate-300 sm:flex-row">
          <p className="flex items-center justify-center sm:justify-start text-center sm:text-left gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-amber-300 shrink-0" />
            <span>© {CURRENT_YEAR} PulseStage Inc. Crafted for unforgettable live moments.</span>
          </p>

          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-5 gap-y-2.5">
            {[
              { label: 'Privacy Policy', icon: Lock },
              { label: 'Terms of Service', icon: FileText },
              { label: 'Help Center', icon: LifeBuoy },
            ].map(({ label, icon: Icon }) => (
              <button
                key={label}
                type="button"
                onClick={() => handleInfoToast(label)}
                className="inline-flex items-center gap-1.5 transition-colors hover:text-amber-200 cursor-pointer"
              >
                <Icon className="h-3.5 w-3.5 text-teal-300" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
