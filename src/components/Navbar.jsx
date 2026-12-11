import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Calendar,
  Ticket,
  LogOut,
  ChevronDown,
  Menu,
  X,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const NAV_LINKS = [
  { label: 'Events', to: '/events', icon: Calendar },
  { label: 'My Bookings', to: '/my-bookings', icon: Ticket },
];

export default function Navbar() {
  const { user, logout } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [prevPath, setPrevPath] = useState(location.pathname);
  const profileRef = useRef(null);

  if (location.pathname !== prevPath) {
    setPrevPath(location.pathname);
    setProfileOpen(false);
    setMobileOpen(false);
  }

  useEffect(() => {
    const handleOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        setProfileOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    logout();
    setProfileOpen(false);
    setMobileOpen(false);
    navigate('/events');
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white/85 backdrop-blur-xl border-b border-stone-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link
          to="/"
          className="flex items-center gap-2.5 sm:gap-3 min-w-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/60 rounded-xl"
        >
          <div className="w-9 h-9 shrink-0 rounded-xl gradient-vibrant flex items-center justify-center border border-white/30 shadow-sm group-hover:scale-105 transition-transform duration-200">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div className="flex flex-col leading-none min-w-0">
            <span className="text-base sm:text-lg font-bold tracking-tight gradient-text whitespace-nowrap">
              PulseStage
            </span>
            <span className="text-[9px] font-bold uppercase tracking-[0.22em] text-amber-600 mt-0.5 whitespace-nowrap">
              VIP PASSES
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav
          className="hidden md:flex items-center gap-1 bg-stone-100/80 p-1 rounded-xl border border-stone-200/60"
          aria-label="Primary"
        >
          {NAV_LINKS.map(({ label, to, icon: Icon }) => {
            const active = isActive(to);
            return (
              <Link
                key={to}
                to={to}
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  active
                    ? 'bg-white text-teal-700 shadow-sm border border-stone-200/80'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60 border border-transparent'
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${
                    active ? 'text-teal-600' : 'text-slate-400'
                  }`}
                />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Right Side Auth / Profile */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                className="flex items-center gap-2.5 pl-1.5 pr-3 py-1.5 rounded-xl bg-white hover:bg-stone-50 border border-stone-200/80 hover:border-teal-300/80 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/60 shadow-sm cursor-pointer"
              >
                <div className="p-[1.5px] rounded-lg gradient-vibrant shadow-sm">
                  <div className="w-7 h-7 rounded-[6.5px] bg-white flex items-center justify-center text-xs font-bold text-teal-700">
                    {user.initials || 'PS'}
                  </div>
                </div>
                <span className="text-sm font-semibold text-slate-800 max-w-[130px] truncate">
                  {user.name}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-500 transition-transform duration-200 ${
                    profileOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {profileOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-64 rounded-2xl bg-white/95 backdrop-blur-xl border border-stone-200/80 shadow-sm overflow-hidden"
                >
                  <div className="px-4 py-3.5 border-b border-stone-200/80 bg-stone-50/70">
                    <div className="flex items-center gap-3">
                      <div className="p-[1.5px] rounded-lg gradient-vibrant shrink-0">
                        <div className="w-9 h-9 rounded-[6.5px] bg-white flex items-center justify-center text-xs font-bold text-teal-700">
                          {user.initials || 'PS'}
                        </div>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {user.name}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          {user.email}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-1.5 space-y-0.5">
                    <Link
                      to="/my-bookings"
                      role="menuitem"
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:text-slate-900 hover:bg-stone-100/70 transition-colors"
                    >
                      <Ticket className="w-4 h-4 text-teal-600" />
                      My Bookings
                    </Link>
                  </div>

                  <div className="p-1.5 border-t border-stone-200/80">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-rose-600 hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <Link
                to="/login"
                className="inline-flex items-center justify-center px-3.5 py-2 rounded-xl text-sm font-medium text-slate-700 hover:text-slate-900 bg-white hover:bg-stone-50 border border-stone-200/80 transition-all duration-200"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center justify-center px-4 py-2 rounded-xl text-sm font-semibold text-white gradient-primary hover:opacity-95 border border-transparent transition-all duration-200 shadow-sm active:scale-[0.98]"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          className="md:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center p-2 rounded-xl bg-white border border-stone-200/80 text-slate-700 hover:text-slate-900 hover:bg-stone-50 transition-colors shrink-0"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>
    </header>

      {/* Mobile Sidebar Backdrop */}
      <div
        aria-hidden="true"
        onClick={() => setMobileOpen(false)}
        className={`fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs md:hidden transition-opacity duration-300 ease-out ${
          mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Mobile Right-to-Left Sidebar */}
      <aside
        aria-label="Mobile menu"
        aria-hidden={!mobileOpen}
        className={`fixed top-0 right-0 bottom-0 z-50 w-72 max-w-[85vw] bg-white/95 backdrop-blur-xl border-l border-stone-200/80 md:hidden flex flex-col transition-transform duration-300 ease-out ${
          mobileOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Sidebar Header */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-stone-200/80 shrink-0">
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5 min-w-0"
          >
            <div className="w-8 h-8 shrink-0 rounded-xl gradient-vibrant flex items-center justify-center border border-white/30 shadow-sm">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div className="flex flex-col leading-none min-w-0">
              <span className="text-base font-bold tracking-tight gradient-text whitespace-nowrap">
                PulseStage
              </span>
              <span className="text-[9px] font-bold uppercase tracking-[0.22em] text-amber-600 mt-0.5 whitespace-nowrap">
                VIP PASSES
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center p-2 rounded-xl bg-white border border-stone-200/80 text-slate-700 hover:text-slate-900 hover:bg-stone-50 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sidebar Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col justify-between gap-4">
          <nav
            className="space-y-1 bg-stone-100/70 p-1.5 rounded-2xl border border-stone-200/60"
            aria-label="Mobile navigation"
          >
            {NAV_LINKS.map(({ label, to, icon: Icon }) => {
              const active = isActive(to);
              return (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    active
                      ? 'bg-white text-teal-700 shadow-sm border border-stone-200/80'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/60 border border-transparent'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 ${
                      active ? 'text-teal-600' : 'text-slate-400'
                    }`}
                  />
                  {label}
                </Link>
              );
            })}
          </nav>

          <div className="pt-3 border-t border-stone-200/80">
            {user ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 px-2">
                  <div className="p-[1.5px] rounded-lg gradient-vibrant shrink-0">
                    <div className="w-9 h-9 rounded-[6.5px] bg-white flex items-center justify-center text-xs font-bold text-teal-700">
                      {user.initials || <User className="w-4 h-4" />}
                    </div>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {user.name}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {user.email}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full min-h-[44px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-rose-600 bg-rose-50 hover:bg-rose-100/80 border border-rose-200 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex min-h-[44px] items-center justify-center px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 bg-white border border-stone-200/80 hover:bg-stone-50 transition-colors text-center"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex min-h-[44px] items-center justify-center px-3 py-2.5 rounded-xl text-sm font-semibold text-white gradient-primary border border-transparent shadow-sm transition-all text-center"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
