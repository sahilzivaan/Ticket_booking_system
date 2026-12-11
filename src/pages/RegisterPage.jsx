import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Ticket,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  QrCode,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterPage() {
  const { register } = useApp();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const liveErrors = useMemo(() => {
    const errs = {};
    if (!name.trim()) {
      errs.name = 'Full name is required.';
    } else if (name.trim().length < 2) {
      errs.name = 'Full name must be at least 2 characters.';
    }

    if (!email.trim()) {
      errs.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }

    if (!password) {
      errs.password = 'Password is required.';
    } else if (password.length < 6) {
      errs.password = 'Password must be at least 6 characters.';
    }

    if (!confirmPassword) {
      errs.confirmPassword = 'Please confirm your password.';
    } else if (confirmPassword !== password) {
      errs.confirmPassword = 'Passwords do not match.';
    }

    return errs;
  }, [name, email, password, confirmPassword]);

  const showError = (field) => (touched[field] || submitted) && liveErrors[field];

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    if (Object.keys(liveErrors).length > 0) return;

    setIsSubmitting(true);
    setTimeout(() => {
      register(name.trim(), email.trim());
      setIsSubmitting(false);
      navigate('/events');
    }, 220);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 grid grid-cols-1 lg:grid-cols-2">
      {/* Left Promotional Panel */}
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden p-12 border-r border-zinc-800/80">
        <div className="absolute inset-0 gradient-vibrant opacity-90" />
        <div className="absolute inset-0 bg-zinc-950/35 backdrop-blur-[2px]" />

        {/* Ambient Glows */}
        <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-rose-400/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-20 h-96 w-96 rounded-full bg-indigo-400/25 blur-3xl" />

        {/* Brand Header */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-950/50 border border-white/20 backdrop-blur-md">
            <Ticket className="h-5 w-5 text-white" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-white">PulseStage</span>
            <p className="text-xs text-white/75">Live Events & Digital Passes</p>
          </div>
        </div>

        {/* Center Content */}
        <div className="relative z-10 space-y-8 my-auto py-8">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-zinc-950/40 text-white border border-white/20 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              Join 120,000+ Event Explorers
            </span>
            <h1 className="text-4xl xl:text-5xl font-bold tracking-tight text-white leading-[1.12]">
              Your front-row pass to the moments that matter.
            </h1>
            <p className="text-base text-white/85 max-w-md leading-relaxed">
              Create your free PulseStage account in seconds to reserve seats, manage digital passes, and unlock early-bird drops.
            </p>
          </div>

          {/* Perk Highlights */}
          <div className="space-y-3 max-w-md">
            <div className="flex items-start gap-3.5 rounded-2xl bg-zinc-950/50 backdrop-blur-md border border-white/15 p-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-500/25 border border-violet-300/30">
                <QrCode className="h-4 w-4 text-violet-200" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">Instant QR Digital Wallet</h3>
                <p className="text-xs text-white/75 mt-0.5">
                  Check in at any venue in seconds with verified, tamper-proof passes.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-2xl bg-zinc-950/50 backdrop-blur-md border border-white/15 p-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/25 border border-emerald-300/30">
                <ShieldCheck className="h-4 w-4 text-emerald-200" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">Flexible Seat Protection</h3>
                <p className="text-xs text-white/75 mt-0.5">
                  Cancel eligible bookings with a single click and instant seat restoration.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Stats */}
        <div className="relative z-10 flex items-center justify-between pt-6 border-t border-white/15 text-xs text-white/80">
          <span>Trusted by 500+ global organizers</span>
          <span>Zero hidden platform fees</span>
        </div>
      </div>

      {/* Right Registration Card */}
      <div className="flex flex-col items-center justify-center p-6 sm:p-10 bg-zinc-950">
        {/* Mobile Brand Header */}
        <div className="lg:hidden flex items-center gap-2.5 mb-8">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl gradient-vibrant">
            <Ticket className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight text-zinc-100">PulseStage</span>
        </div>

        <div className="w-full max-w-md bg-zinc-900/60 backdrop-blur-md border border-zinc-800/80 rounded-2xl p-8">
          <div className="space-y-2 mb-7">
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              Get Started
            </span>
            <h2 className="text-2xl font-semibold tracking-tight text-zinc-100">
              Create your account
            </h2>
            <p className="text-sm text-zinc-400">
              Sign up to discover live events and book instant digital tickets.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {/* Full Name */}
            <div className="space-y-1.5">
              <label htmlFor="reg-name" className="block text-xs font-medium text-zinc-300">
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                <input
                  id="reg-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onBlur={() => handleBlur('name')}
                  placeholder="Jordan Taylor"
                  className={`w-full bg-zinc-900/80 border rounded-lg pl-10 pr-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-1 transition-colors ${
                    showError('name')
                      ? 'border-rose-500/70 focus:border-rose-500 focus:ring-rose-500/50'
                      : 'border-zinc-800 focus:border-zinc-600 focus:ring-zinc-600'
                  }`}
                />
              </div>
              {showError('name') && <p className="text-xs text-rose-400">{liveErrors.name}</p>}
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label htmlFor="reg-email" className="block text-xs font-medium text-zinc-300">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                <input
                  id="reg-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={() => handleBlur('email')}
                  placeholder="jordan@example.com"
                  className={`w-full bg-zinc-900/80 border rounded-lg pl-10 pr-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-1 transition-colors ${
                    showError('email')
                      ? 'border-rose-500/70 focus:border-rose-500 focus:ring-rose-500/50'
                      : 'border-zinc-800 focus:border-zinc-600 focus:ring-zinc-600'
                  }`}
                />
              </div>
              {showError('email') && <p className="text-xs text-rose-400">{liveErrors.email}</p>}
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label htmlFor="reg-password" className="block text-xs font-medium text-zinc-300">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onBlur={() => handleBlur('password')}
                  placeholder="Minimum 6 characters"
                  className={`w-full bg-zinc-900/80 border rounded-lg pl-10 pr-10 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-1 transition-colors ${
                    showError('password')
                      ? 'border-rose-500/70 focus:border-rose-500 focus:ring-rose-500/50'
                      : 'border-zinc-800 focus:border-zinc-600 focus:ring-zinc-600'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {showError('password') && (
                <p className="text-xs text-rose-400">{liveErrors.password}</p>
              )}
            </div>

            {/* Confirm Password */}
            <div className="space-y-1.5">
              <label htmlFor="reg-confirm" className="block text-xs font-medium text-zinc-300">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                <input
                  id="reg-confirm"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  onBlur={() => handleBlur('confirmPassword')}
                  placeholder="Re-enter your password"
                  className={`w-full bg-zinc-900/80 border rounded-lg pl-10 pr-10 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-1 transition-colors ${
                    showError('confirmPassword')
                      ? 'border-rose-500/70 focus:border-rose-500 focus:ring-rose-500/50'
                      : 'border-zinc-800 focus:border-zinc-600 focus:ring-zinc-600'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {showError('confirmPassword') && (
                <p className="text-xs text-rose-400">{liveErrors.confirmPassword}</p>
              )}
            </div>

            {/* Live Validation Checklist */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                  password.length >= 6
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                    : 'bg-zinc-800/80 text-zinc-400 border-zinc-700/50'
                }`}
              >
                <CheckCircle2 className="h-3 w-3" />
                6+ characters
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                  password.length > 0 && password === confirmPassword
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                    : 'bg-zinc-800/80 text-zinc-400 border-zinc-700/50'
                }`}
              >
                <CheckCircle2 className="h-3 w-3" />
                Passwords match
              </span>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 gradient-vibrant hover:opacity-95 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-all active:scale-[0.98] disabled:opacity-60 cursor-pointer"
            >
              {isSubmitting ? 'Creating account...' : 'Create Account'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-zinc-400">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-medium text-violet-400 hover:text-violet-300 transition-colors"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
