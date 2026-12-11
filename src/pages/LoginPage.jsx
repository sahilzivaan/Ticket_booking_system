import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Sparkles,
  Ticket,
  ArrowRight,
  Zap,
  ShieldCheck,
  Calendar,
  MapPin,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const { login, showToast } = useApp();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const nextErrors = {};
    if (!email.trim()) {
      nextErrors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      nextErrors.password = 'Password is required.';
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setTimeout(() => {
      login(email.trim());
      setIsSubmitting(false);
      navigate('/events');
    }, 220);
  };

  const handleDemoLogin = () => {
    login('alex@pulsestage.io');
    navigate('/events');
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();
    showToast(
      email.trim() && EMAIL_REGEX.test(email.trim())
        ? `Password reset instructions sent to ${email.trim()}.`
        : 'Enter your email above or use Demo Quick Login to explore PulseStage.',
      'info'
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 grid grid-cols-1 lg:grid-cols-2">
      {/* Left Promotional Panel */}
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden p-12 bg-gradient-to-br from-teal-600 via-sky-600 to-orange-500 border-r border-slate-200/80">
        {/* Decorative Luminous Orbs */}
        <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-cyan-300/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-20 h-96 w-96 rounded-full bg-amber-300/30 blur-3xl" />

        {/* Brand Header */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 border border-white/25 backdrop-blur-md">
            <Ticket className="h-5 w-5 text-white" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-white">PulseStage</span>
            <p className="text-xs text-white/85">Live Events &amp; Digital Passes</p>
          </div>
        </div>

        {/* Center Hero Copy + Decorative Event Cards */}
        <div className="relative z-10 space-y-8 my-auto py-8">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-white/15 text-white border border-white/25 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-amber-200" />
              Season 2026–2027 Now Live
            </span>
            <h1 className="text-4xl xl:text-5xl font-bold tracking-tight text-white leading-[1.12]">
              Every unforgettable night starts with one pass.
            </h1>
            <p className="text-base text-white/90 max-w-md leading-relaxed">
              Discover curated concerts, tech summits, founder forums, and live arena showcases with instant QR ticket delivery.
            </p>
          </div>

          {/* Decorative Event-Themed Cards */}
          <div className="grid grid-cols-1 gap-3.5 max-w-md">
            <div className="rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 p-4 transition-all duration-200 hover:bg-white/20">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-white/20 text-white border border-white/30">
                  Trending Now
                </span>
                <span className="text-xs font-semibold text-amber-100">$149 / pass</span>
              </div>
              <h3 className="mt-2.5 text-sm font-semibold text-white tracking-tight">
                Neon Horizon Electronic Festival
              </h3>
              <div className="mt-2 flex items-center gap-4 text-xs text-white/85">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" /> Dec 22, 2026
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" /> Red Rocks, CO
                </span>
              </div>
            </div>

            <div className="rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 p-4 translate-x-4 transition-all duration-200 hover:bg-white/20">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-white/20 text-white border border-white/30">
                  Featured Summit
                </span>
                <span className="text-xs font-semibold text-emerald-100">142 seats left</span>
              </div>
              <h3 className="mt-2.5 text-sm font-semibold text-white tracking-tight">
                AI &amp; Future Stack Summit 2026
              </h3>
              <div className="mt-2 flex items-center gap-4 text-xs text-white/85">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" /> Dec 28, 2026
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" /> Moscone Center, SF
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Live Stats Footer */}
        <div className="relative z-10 grid grid-cols-3 gap-4 pt-6 border-t border-white/25">
          <div>
            <p className="text-xl font-bold tracking-tight text-white">10,000+</p>
            <p className="text-xs text-white/85">Live Events</p>
          </div>
          <div>
            <p className="text-xl font-bold tracking-tight text-white flex items-center gap-1.5">
              <Zap className="h-4 w-4 text-amber-200" /> Instant
            </p>
            <p className="text-xs text-white/85">Digital Passes</p>
          </div>
          <div>
            <p className="text-xl font-bold tracking-tight text-white flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-200" /> 100%
            </p>
            <p className="text-xs text-white/85">Verified Venues</p>
          </div>
        </div>
      </div>

      {/* Right Login Form Panel */}
      <div className="relative flex flex-col items-center justify-center p-6 sm:p-10 bg-slate-50">
        {/* Mobile Brand Header */}
        <div className="lg:hidden flex items-center gap-2.5 mb-8">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl gradient-vibrant shadow-sm">
            <Ticket className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight text-slate-900">PulseStage</span>
        </div>

        <div className="w-full max-w-md bg-white border border-slate-200/80 shadow-sm rounded-2xl p-8">
          <div className="space-y-2 mb-7">
            <span className="text-xs font-medium uppercase tracking-wider text-teal-600">
              Welcome Back
            </span>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
              Sign in to your account
            </h2>
            <p className="text-sm text-slate-500">
              Access your tickets, upcoming bookings, and curated events.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {/* Email Field */}
            <div className="space-y-1.5">
              <label htmlFor="login-email" className="block text-xs font-medium text-slate-700">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                  }}
                  placeholder="alex@pulsestage.io"
                  className={`w-full bg-white border rounded-lg pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 transition-colors ${
                    errors.email
                      ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/30'
                      : 'border-slate-200 focus:border-teal-500 focus:ring-teal-500/30'
                  }`}
                />
              </div>
              {errors.email && <p className="text-xs text-rose-600">{errors.email}</p>}
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="login-password" className="block text-xs font-medium text-slate-700">
                  Password
                </label>
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-xs font-medium text-teal-600 hover:text-teal-700 transition-colors cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                  }}
                  placeholder="Enter your password"
                  className={`w-full bg-white border rounded-lg pl-10 pr-10 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 transition-colors ${
                    errors.password
                      ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/30'
                      : 'border-slate-200 focus:border-teal-500 focus:ring-teal-500/30'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-rose-600">{errors.password}</p>}
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between">
              <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 bg-white text-teal-600 focus:ring-teal-500/30"
                />
                <span className="text-xs text-slate-600">Remember me for 30 days</span>
              </label>
            </div>

            {/* Gradient Login Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 gradient-primary hover:opacity-95 text-white px-4 py-2.5 rounded-lg text-sm font-medium shadow-sm transition-all active:scale-[0.98] disabled:opacity-60 cursor-pointer"
            >
              {isSubmitting ? 'Signing in...' : 'Sign In'}
              <ArrowRight className="h-4 w-4" />
            </button>

            {/* Demo Quick Login */}
            <button
              type="button"
              onClick={handleDemoLogin}
              className="w-full inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-700 px-4 py-2.5 rounded-lg text-sm font-medium shadow-sm transition-all active:scale-[0.98] cursor-pointer"
            >
              <Sparkles className="h-4 w-4 text-orange-500" />
              Demo Quick Login (Alex Rivera)
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Don&apos;t have an account?{' '}
            <Link
              to="/register"
              className="font-medium text-teal-600 hover:text-teal-700 transition-colors"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
