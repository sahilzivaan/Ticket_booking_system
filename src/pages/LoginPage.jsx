import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  User,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, demoLogin, showToast } = useApp();

  const [loginMode, setLoginMode] = useState('user'); // 'user' | 'admin'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const isAdmin = loginMode === 'admin';

  const validate = () => {
    const nextErrors = {};
    if (!email.trim()) {
      nextErrors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const loginAs = isAdmin ? 'admin' : 'user';
      const result = await login(email.trim(), password, loginAs);
      if (!result?.ok) {
        if (result?.errors && Object.keys(result.errors).length > 0) {
          setErrors((prev) => ({
            ...prev,
            ...(result.errors.email ? { email: result.errors.email } : {}),
            ...(result.errors.password ? { password: result.errors.password } : {}),
          }));
        }
        return;
      }
      const destination =
        result.user?.role === 'admin' ? '/admin/events' : '/events';
      navigate(destination);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoLogin = () => {
    const loginAs = isAdmin ? 'admin' : 'user';
    const demoEmail = isAdmin ? 'admin@pulsestage.io' : 'alex@pulsestage.io';
    setEmail(demoEmail);
    setPassword('demo1234');
    setErrors({});
    demoLogin(demoEmail, loginAs);
    navigate(isAdmin ? '/admin/events' : '/events');
  };

  const handleForgotPassword = () => {
    showToast('Password reset link sent to your email (demo).', 'info');
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-luxury-canvas px-4 py-8 sm:py-12 text-slate-900">
      {/* Subtle decorative ambient orbs */}
      <div className="pointer-events-none fixed -top-24 -left-24 h-80 w-80 rounded-full bg-teal-400/10 blur-3xl" />
      <div className="pointer-events-none fixed -bottom-24 -right-24 h-80 w-80 rounded-full bg-rose-400/10 blur-3xl" />

      <div className="relative w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center">
          <Link to="/events" className="inline-flex items-center gap-2.5 group">
            <div className="gradient-vibrant flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="text-left">
              <span className="block text-xl font-bold tracking-tight text-slate-900">
                Pulse<span className="gradient-text">Stage</span>
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-widest text-amber-600">
                Live Events &amp; Passes
              </span>
            </div>
          </Link>
        </div>

        {/* Centered Auth Card */}
        <div className="rounded-2xl border border-stone-200/80 bg-white/95 p-5 shadow-sm backdrop-blur-md sm:p-8">
          {/* Login Mode Tabs: Normal User vs Admin */}
          <div
            role="tablist"
            aria-label="Login type"
            className="mb-6 grid grid-cols-2 gap-1.5 rounded-xl border border-stone-200/80 bg-stone-100/80 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!isAdmin}
              onClick={() => {
                setLoginMode('user');
                setErrors({});
              }}
              className={`inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg px-2.5 sm:px-3 py-2 text-xs font-semibold transition-all cursor-pointer ${
                !isAdmin
                  ? 'bg-white text-teal-700 shadow-sm border border-stone-200/80'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <User className="h-3.5 w-3.5" />
              <span>User Login</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isAdmin}
              onClick={() => {
                setLoginMode('admin');
                setErrors({});
              }}
              className={`inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg px-2.5 sm:px-3 py-2 text-xs font-semibold transition-all cursor-pointer ${
                isAdmin
                  ? 'bg-white text-indigo-700 shadow-sm border border-stone-200/80'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Admin Login</span>
            </button>
          </div>

          <div className="mb-6">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              {isAdmin ? 'Admin Console Sign In' : 'Sign in to your account'}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              {isAdmin
                ? 'Manage events, seat inventory, and attendee bookings.'
                : 'Access your tickets, upcoming bookings, and curated events.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {/* Email */}
            <div className="space-y-1.5">
              <label
                htmlFor="login-email"
                className="block text-xs font-medium text-slate-700"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                  }}
                  placeholder={isAdmin ? 'admin@pulsestage.io' : 'alex@pulsestage.io'}
                  className={`w-full rounded-lg border bg-white pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 transition-colors ${
                    errors.email
                      ? 'border-rose-500/70 focus:border-rose-500 focus:ring-rose-500/40'
                      : 'border-slate-200 focus:border-teal-500 focus:ring-teal-500/30'
                  }`}
                />
              </div>
              {errors.email && (
                <p className="text-xs text-rose-600">{errors.email}</p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-medium text-slate-700"
                >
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
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                  }}
                  placeholder="Enter your password"
                  className={`w-full rounded-lg border bg-white pl-10 pr-10 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 transition-colors ${
                    errors.password
                      ? 'border-rose-500/70 focus:border-rose-500 focus:ring-rose-500/40'
                      : 'border-slate-200 focus:border-teal-500 focus:ring-teal-500/30'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-rose-600">{errors.password}</p>
              )}
            </div>

            {/* Remember Me */}
            <label className="inline-flex items-center gap-2.5 text-xs text-slate-600 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 bg-white text-teal-600 focus:ring-teal-500 focus:ring-offset-0 cursor-pointer"
              />
              Remember me for 30 days
            </label>

            {/* Primary Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full min-h-[44px] inline-flex items-center justify-center gap-2 text-white px-4 py-2.5 rounded-lg text-sm font-semibold shadow-sm transition-all hover:opacity-95 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer ${
                isAdmin ? 'gradient-vibrant' : 'gradient-primary'
              }`}
            >
              <span>
                {isSubmitting
                  ? 'Signing In...'
                  : isAdmin
                  ? 'Sign In as Admin'
                  : 'Sign In'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>

            {/* Demo Quick Login */}
            <button
              type="button"
              onClick={handleDemoLogin}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 bg-stone-50 hover:bg-stone-100 border border-stone-200 text-slate-700 px-3 sm:px-4 py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-all active:scale-[0.98] cursor-pointer text-center"
            >
              <Sparkles className="h-4 w-4 text-teal-600 shrink-0" />
              <span>
                {isAdmin
                  ? 'Demo Quick Login (Admin Console)'
                  : 'Demo Quick Login (Alex Rivera)'}
              </span>
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-500">
            Don&apos;t have an account?{' '}
            <Link
              to="/register"
              className="font-semibold text-teal-600 hover:text-teal-700 transition-colors"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
