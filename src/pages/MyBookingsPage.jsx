import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Ticket,
  CheckCircle2,
  XCircle,
  Calendar,
  Clock,
  MapPin,
  Eye,
  Ban,
  Sparkles,
  ArrowRight,
  X,
  User,
  Mail,
  Hash,
  QrCode,
  Receipt,
  Search,
  RefreshCw,
  AlertCircle,
  LogIn,
  Wallet,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useApp } from '../context/AppContext';
import { CATEGORY_STYLES } from '../data/mockData';
import { showConfirmDialog } from '../utils/swal';
import { isBookingOwner, isEventPast } from '../utils/bookingRules';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

const FILTER_TABS = ['All', 'Confirmed', 'Cancelled'];

function DeterministicQR({ seed }) {
  const size = 9;
  const cells = useMemo(() => {
    let hash = 2166136261;
    for (let i = 0; i < seed.length; i += 1) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const grid = [];
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        const isCorner =
          (r < 3 && c < 3) ||
          (r < 3 && c >= size - 3) ||
          (r >= size - 3 && c < 3);
        if (isCorner) {
          const border =
            r === 0 ||
            r === 2 ||
            r === size - 1 ||
            r === size - 3 ||
            c === 0 ||
            c === 2 ||
            c === size - 1 ||
            c === size - 3;
          const center =
            (r === 1 && c === 1) ||
            (r === 1 && c === size - 2) ||
            (r === size - 2 && c === 1);
          grid.push(border || center);
        } else {
          hash = Math.imul(hash ^ (r * 31 + c * 17), 16777619);
          grid.push((hash >>> 0) % 2 === 0);
        }
      }
    }
    return grid;
  }, [seed]);

  return (
    <div className="inline-flex flex-col items-center gap-2 rounded-xl border border-stone-200 bg-white p-3 shadow-sm">
      <div
        className="grid gap-0.5"
        style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
        aria-label="Digital ticket QR code"
      >
        {cells.map((filled, idx) => (
          <span
            key={idx}
            className={`h-2.5 w-2.5 rounded-[1px] ${
              filled ? 'bg-slate-900' : 'bg-transparent'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

function BookingsSkeleton() {
  return (
    <div className="space-y-4" aria-label="Loading bookings">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="animate-pulse rounded-2xl border border-stone-200/80 bg-white/90 p-6 shadow-sm"
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="h-28 w-full rounded-xl bg-stone-200/70 sm:w-44" />
              <div className="space-y-3">
                <div className="flex gap-2">
                  <div className="h-5 w-20 rounded-full bg-stone-200/80" />
                  <div className="h-5 w-24 rounded-full bg-stone-200/80" />
                </div>
                <div className="h-6 w-64 rounded-lg bg-stone-200/80" />
                <div className="h-4 w-72 rounded-lg bg-stone-200/60" />
              </div>
            </div>
            <div className="flex items-center gap-6">
              <div className="h-10 w-20 rounded-lg bg-stone-200/70" />
              <div className="h-10 w-24 rounded-lg bg-stone-200/70" />
              <div className="h-10 w-32 rounded-lg bg-stone-200/80" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function MyBookingsPage() {
  const {
    user,
    bookings,
    bookingsLoading,
    bookingsError,
    fetchMyBookings,
    cancelBooking,
  } = useApp();
  const [activeFilter, setActiveFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);

  useBodyScrollLock(Boolean(selectedBooking));

  useEffect(() => {
    const token = localStorage.getItem('pulsestage_token');
    if (token) {
      fetchMyBookings();
    }
  }, [fetchMyBookings]);

  const userBookings = useMemo(() => {
    if (!user) return [];
    return bookings.filter((b) => isBookingOwner(b, user));
  }, [bookings, user]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedBooking(null);
      }
    };
    if (selectedBooking) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedBooking]);

  const stats = useMemo(() => {
    const total = userBookings.length;
    const confirmedList = userBookings.filter((b) => b.status === 'Confirmed');
    const cancelled = userBookings.filter((b) => b.status === 'Cancelled').length;
    const activeTickets = confirmedList.reduce((sum, b) => sum + (b.tickets || 0), 0);
    const totalSpent = confirmedList.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
    return {
      total,
      confirmed: confirmedList.length,
      cancelled,
      activeTickets,
      totalSpent,
    };
  }, [userBookings]);

  const filteredBookings = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return userBookings.filter((b) => {
      const matchesStatus = activeFilter === 'All' || b.status === activeFilter;
      if (!matchesStatus) return false;
      if (!normalizedQuery) return true;
      return (
        b.eventName?.toLowerCase().includes(normalizedQuery) ||
        b.id?.toLowerCase().includes(normalizedQuery) ||
        b.eventCode?.toLowerCase().includes(normalizedQuery) ||
        b.venue?.toLowerCase().includes(normalizedQuery) ||
        b.category?.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [userBookings, activeFilter, searchQuery]);

  const tabCounts = {
    All: stats.total,
    Confirmed: stats.confirmed,
    Cancelled: stats.cancelled,
  };

  return (
    <div className="flex min-h-screen flex-col bg-luxury-canvas text-slate-900">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:py-10 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-6 sm:mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200/80 bg-teal-50/90 px-3 py-1 text-xs font-medium uppercase tracking-wider text-teal-700">
              <Ticket className="h-3.5 w-3.5 text-teal-600" />
              Ticket Wallet
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              My Bookings
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 sm:text-base break-words">
              {user
                ? `Signed in as ${user.name} (${user.email}). Access your digital passes and reservation history.`
                : 'Sign in to view your digital passes, manage upcoming reservations, and track booking history.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {user && (
              <button
                type="button"
                onClick={() => fetchMyBookings()}
                disabled={bookingsLoading}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-stone-200/90 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm transition-all hover:border-stone-300 hover:bg-stone-50 active:scale-[0.98] disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-4 w-4 text-slate-500 ${
                    bookingsLoading ? 'animate-spin' : ''
                  }`}
                />
                Refresh
              </button>
            )}
            <Link
              to="/events"
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg gradient-primary px-4 py-2 text-sm font-medium text-white shadow-sm transition-all hover:opacity-95 active:scale-[0.98]"
            >
              <Sparkles className="h-4 w-4" />
              Explore Events
            </Link>
          </div>
        </div>

        {/* Unauthenticated State */}
        {!user ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-stone-200/80 bg-white/95 px-6 py-16 text-center shadow-sm">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-teal-200 bg-teal-50 text-teal-600">
              <LogIn className="h-7 w-7" />
            </div>
            <h2 className="mt-5 text-xl font-semibold tracking-tight text-slate-900">
              Sign in to view your bookings
            </h2>
            <p className="mt-2 max-w-md text-sm text-slate-500">
              Your digital entry passes, QR codes, and reservation history are tied to your PulseStage account.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-lg gradient-primary px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-all hover:opacity-95 active:scale-[0.98]"
              >
                <LogIn className="h-4 w-4" />
                Sign In
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-all hover:bg-stone-50"
              >
                Create Account
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* 4 Booking Statistics Bento Cards */}
            <section className="mb-6 sm:mb-8 grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
              <div className="rounded-2xl border border-stone-200/80 bg-white/95 p-3.5 sm:p-6 shadow-sm transition-all duration-200 hover:border-stone-300">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] sm:text-xs font-medium uppercase tracking-wider text-slate-500">
                    Total Bookings
                  </span>
                  <span className="flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl border border-teal-200 bg-teal-50 text-teal-600">
                    <Ticket className="h-4 w-4 sm:h-5 sm:w-5" />
                  </span>
                </div>
                <p className="mt-2.5 sm:mt-4 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                  {stats.total}
                </p>
                <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-xs text-slate-500 line-clamp-1">
                  All reservations on your account
                </p>
              </div>

              <div className="rounded-2xl border border-stone-200/80 bg-white/95 p-3.5 sm:p-6 shadow-sm transition-all duration-200 hover:border-stone-300">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] sm:text-xs font-medium uppercase tracking-wider text-slate-500">
                    Confirmed
                  </span>
                  <span className="flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-600">
                    <CheckCircle2 className="h-4 w-4 sm:h-5 sm:w-5" />
                  </span>
                </div>
                <p className="mt-2.5 sm:mt-4 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                  {stats.confirmed}
                </p>
                <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-xs text-slate-500 line-clamp-1">
                  {stats.activeTickets} active {stats.activeTickets === 1 ? 'pass' : 'passes'} ready
                </p>
              </div>

              <div className="rounded-2xl border border-stone-200/80 bg-white/95 p-3.5 sm:p-6 shadow-sm transition-all duration-200 hover:border-stone-300">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] sm:text-xs font-medium uppercase tracking-wider text-slate-500">
                    Cancelled
                  </span>
                  <span className="flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600">
                    <XCircle className="h-4 w-4 sm:h-5 sm:w-5" />
                  </span>
                </div>
                <p className="mt-2.5 sm:mt-4 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                  {stats.cancelled}
                </p>
                <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-xs text-slate-500 line-clamp-1">
                  Released reservations &amp; refunds
                </p>
              </div>

              <div className="rounded-2xl border border-stone-200/80 bg-white/95 p-3.5 sm:p-6 shadow-sm transition-all duration-200 hover:border-stone-300">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] sm:text-xs font-medium uppercase tracking-wider text-slate-500">
                    Total Spend
                  </span>
                  <span className="flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl border border-sky-200 bg-sky-50 text-sky-600">
                    <Wallet className="h-4 w-4 sm:h-5 sm:w-5" />
                  </span>
                </div>
                <p className="mt-2.5 sm:mt-4 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                  ${stats.totalSpent.toLocaleString()}
                </p>
                <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-xs text-slate-500 line-clamp-1">
                  Across confirmed reservations
                </p>
              </div>
            </section>

            {/* Error Banner */}
            {bookingsError && (
              <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50/90 p-4 text-sm text-rose-800 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2.5">
                  <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
                  <span>{bookingsError}</span>
                </div>
                <button
                  type="button"
                  onClick={() => fetchMyBookings()}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Retry
                </button>
              </div>
            )}

            {/* Filter Tabs & Search Bar */}
            <div className="mb-6 flex flex-col gap-3 sm:gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-stone-200/80 bg-white/95 p-1.5 shadow-sm w-full sm:w-auto">
                {FILTER_TABS.map((tab) => {
                  const isActive = activeFilter === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setActiveFilter(tab)}
                      className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-lg border px-2.5 sm:px-3.5 py-2 text-xs sm:text-sm font-medium transition-all ${
                        isActive
                          ? 'border-teal-200/80 bg-teal-50 text-teal-700'
                          : 'border-transparent text-slate-600 hover:bg-stone-50 hover:text-slate-900'
                      }`}
                    >
                      <span>{tab}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs ${
                          isActive
                            ? 'bg-teal-100 text-teal-700'
                            : 'bg-stone-100 text-slate-600'
                        }`}
                      >
                        {tabCounts[tab]}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full sm:w-80">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search booking ID, event, or venue..."
                  aria-label="Search bookings"
                  className="w-full rounded-xl border border-stone-200/90 bg-white/95 py-2.5 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm transition-colors focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-stone-100 hover:text-slate-600"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Bookings List, Loading Skeleton, or Empty State */}
            {bookingsLoading && userBookings.length === 0 ? (
              <BookingsSkeleton />
            ) : filteredBookings.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-stone-200/80 bg-white/95 px-6 py-16 text-center shadow-sm">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-stone-200 bg-stone-50 text-slate-500">
                  <Ticket className="h-7 w-7" />
                </div>
                <h2 className="mt-5 text-xl font-semibold tracking-tight text-slate-900">
                  {userBookings.length === 0
                    ? 'No bookings yet'
                    : searchQuery.trim()
                      ? 'No matching bookings found'
                      : `No ${activeFilter.toLowerCase()} bookings`}
                </h2>
                <p className="mt-2 max-w-md text-sm text-slate-500">
                  {userBookings.length === 0
                    ? 'Discover live concerts, tech summits, workshops, and showcases. Your booked passes will appear right here.'
                    : searchQuery.trim()
                      ? `No reservations matched "${searchQuery.trim()}". Try a different booking code, event name, or venue.`
                      : `You do not have any ${activeFilter.toLowerCase()} bookings at the moment.`}
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  {searchQuery.trim() && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="inline-flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-all hover:bg-stone-50"
                    >
                      Clear Search
                    </button>
                  )}
                  {userBookings.length > 0 && activeFilter !== 'All' && (
                    <button
                      type="button"
                      onClick={() => setActiveFilter('All')}
                      className="inline-flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-all hover:bg-stone-50"
                    >
                      Show All Bookings
                    </button>
                  )}
                  <Link
                    to="/events"
                    className="inline-flex items-center gap-2 rounded-lg gradient-primary px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-all hover:opacity-95 active:scale-[0.98]"
                  >
                    Browse Events
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredBookings.map((booking) => {
                  const isConfirmed = booking.status === 'Confirmed';
                  const pastEvent = isEventPast(booking);
                  const categoryClass =
                    CATEGORY_STYLES[booking.category] || CATEGORY_STYLES.Other;

                  return (
                    <article
                      key={booking.id}
                      className="group overflow-hidden rounded-2xl border border-stone-200/80 bg-white/95 p-4 sm:p-6 shadow-sm transition-all duration-200 hover:border-teal-300/80"
                    >
                      <div className="flex flex-col gap-5 sm:gap-6 lg:flex-row lg:items-center lg:justify-between">
                        {/* Left: Thumbnail + Event Info */}
                        <div className="flex flex-col gap-4 sm:gap-5 sm:flex-row sm:items-center min-w-0">
                          <div className="relative h-32 w-full shrink-0 overflow-hidden rounded-xl border border-stone-200 bg-slate-100 sm:h-28 sm:w-44">
                            {booking.image ? (
                              <img
                                src={booking.image}
                                alt={booking.eventName}
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center gradient-primary text-white/90">
                                <Ticket className="h-8 w-8" />
                              </div>
                            )}
                          </div>

                          <div className="min-w-0 space-y-2.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${categoryClass}`}
                              >
                                {booking.category}
                              </span>
                              <span
                                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                                  isConfirmed
                                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                    : 'border-rose-200 bg-rose-50 text-rose-700'
                                }`}
                              >
                                {isConfirmed ? (
                                  <CheckCircle2 className="h-3 w-3" />
                                ) : (
                                  <XCircle className="h-3 w-3" />
                                )}
                                {booking.status}
                              </span>
                              {isConfirmed && (
                                <span
                                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                                    pastEvent
                                      ? 'border-stone-200 bg-stone-100 text-slate-600'
                                      : 'border-sky-200 bg-sky-50 text-sky-700'
                                  }`}
                                >
                                  {pastEvent ? 'Completed' : 'Upcoming'}
                                </span>
                              )}
                              <span className="rounded-md bg-stone-100 px-2 py-0.5 font-mono text-xs text-slate-600">
                                {booking.id}
                              </span>
                            </div>

                            <h2 className="line-clamp-2 sm:truncate text-lg font-semibold tracking-tight text-slate-900 sm:text-xl">
                              {booking.eventName}
                            </h2>

                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-slate-600">
                              <span className="inline-flex items-center gap-1.5">
                                <Calendar className="h-4 w-4 text-slate-400 shrink-0" />
                                {booking.eventDate}
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <Clock className="h-4 w-4 text-slate-400 shrink-0" />
                                {booking.eventTime}
                              </span>
                              <span className="inline-flex items-center gap-1.5 min-w-0">
                                <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
                                <span className="break-words min-w-0">{booking.venue}</span>
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Right: Metrics & Actions */}
                        <div className="flex flex-col gap-4 border-t border-stone-200/80 pt-4 sm:flex-row sm:items-center sm:justify-between lg:border-t-0 lg:pt-0">
                          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                            <div>
                              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                                Tickets
                              </p>
                              <p className="mt-1 text-base font-semibold text-slate-900">
                                {booking.tickets}{' '}
                                <span className="text-xs font-normal text-slate-500">
                                  {booking.tickets === 1 ? 'pass' : 'passes'}
                                </span>
                              </p>
                            </div>
                            <div>
                              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                                Total Paid
                              </p>
                              <p className="mt-1 text-base font-bold text-slate-900">
                                ${Number(booking.totalAmount || 0).toLocaleString()}
                              </p>
                            </div>
                            <div className="hidden sm:block">
                              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                                Booked On
                              </p>
                              <p className="mt-1 text-sm text-slate-700">
                                {booking.bookingDate}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                            <button
                              type="button"
                              onClick={() => setSelectedBooking(booking)}
                              className="flex-1 sm:flex-initial min-h-[42px] inline-flex items-center justify-center gap-2 rounded-lg border border-stone-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm transition-all hover:border-stone-300 hover:bg-stone-50 active:scale-[0.98]"
                            >
                              <Eye className="h-4 w-4 text-teal-600 shrink-0" />
                              View Pass
                            </button>

                            {isConfirmed &&
                              isBookingOwner(booking, user) &&
                              !pastEvent && (
                                <button
                                  type="button"
                                  onClick={async () => {
                                    const confirmed = await showConfirmDialog({
                                      title: 'Cancel this booking?',
                                      text: `Are you sure you want to cancel ${booking.tickets} ticket(s) for "${booking.eventName}"?`,
                                      confirmButtonText: 'Yes, Cancel Booking',
                                      cancelButtonText: 'Keep Ticket',
                                      danger: true,
                                    });
                                    if (confirmed) {
                                      cancelBooking(booking.id);
                                    }
                                  }}
                                  className="flex-1 sm:flex-initial min-h-[42px] inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-medium text-rose-700 transition-all hover:bg-rose-100 active:scale-[0.98]"
                                >
                                  <Ban className="h-4 w-4 shrink-0" />
                                  Cancel Booking
                                </button>
                              )}
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>

      {/* Ticket Pass / Booking Details Modal */}
      {selectedBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto overscroll-contain bg-slate-900/45 p-3 sm:p-4 backdrop-blur-sm"
          onClick={() => setSelectedBooking(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="ticket-pass-title"
        >
          <div
            className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-stone-200 bg-white text-slate-900 shadow-sm"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Pass Banner */}
            <div className="relative h-36 w-full overflow-hidden border-b border-stone-200 gradient-primary">
              {selectedBooking.image && (
                <img
                  src={selectedBooking.image}
                  alt={selectedBooking.eventName}
                  className="h-full w-full object-cover opacity-85"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/85 via-slate-900/45 to-slate-900/15" />
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg border border-white/25 bg-slate-900/50 text-white transition-colors hover:bg-slate-900/75"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="absolute bottom-4 left-4 right-4 sm:left-6 sm:right-6 flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-slate-900/60 px-2.5 py-0.5 text-xs font-medium text-white">
                    <QrCode className="h-3 w-3 text-sky-300" />
                    Digital Entry Pass
                  </span>
                  <h3
                    id="ticket-pass-title"
                    className="mt-1.5 truncate text-lg font-bold tracking-tight text-white"
                  >
                    {selectedBooking.eventName}
                  </h3>
                </div>
                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                    selectedBooking.status === 'Confirmed'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'border-rose-200 bg-rose-50 text-rose-700'
                  }`}
                >
                  {selectedBooking.status}
                </span>
              </div>
            </div>

            {/* Pass Body */}
            <div className="p-4 sm:p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-sm">
                <div className="rounded-xl border border-stone-200/80 bg-stone-50/80 p-3.5 min-w-0">
                  <span className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-slate-500">
                    <Hash className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    Booking ID
                  </span>
                  <p className="mt-1 font-mono font-semibold text-slate-900 break-all">
                    {selectedBooking.id}
                  </p>
                </div>
                <div className="rounded-xl border border-stone-200/80 bg-stone-50/80 p-3.5 min-w-0">
                  <span className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-slate-500">
                    <Ticket className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    Event Code
                  </span>
                  <p className="mt-1 font-mono font-semibold text-slate-900 break-all">
                    {selectedBooking.eventCode}
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-2.5 rounded-xl border border-stone-200/80 bg-stone-50/80 p-3.5 sm:p-4 text-xs sm:text-sm">
                <div className="flex items-start justify-between gap-3">
                  <span className="inline-flex items-center gap-2 text-slate-500 shrink-0">
                    <Calendar className="h-4 w-4 text-slate-400 shrink-0" />
                    Date &amp; Time
                  </span>
                  <span className="min-w-0 text-right font-medium text-slate-900 break-words">
                    {selectedBooking.eventDate} • {selectedBooking.eventTime}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <span className="inline-flex items-center gap-2 text-slate-500 shrink-0">
                    <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
                    Venue
                  </span>
                  <span className="min-w-0 text-right font-medium text-slate-900 break-words">
                    {selectedBooking.venue}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <span className="inline-flex items-center gap-2 text-slate-500 shrink-0">
                    <User className="h-4 w-4 text-slate-400 shrink-0" />
                    Attendee
                  </span>
                  <span className="min-w-0 text-right font-medium text-slate-900 break-words">
                    {selectedBooking.customerName}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <span className="inline-flex items-center gap-2 text-slate-500 shrink-0">
                    <Mail className="h-4 w-4 text-slate-400 shrink-0" />
                    Email
                  </span>
                  <span className="min-w-0 text-right font-medium text-slate-700 break-all">
                    {selectedBooking.customerEmail}
                  </span>
                </div>
              </div>

              {/* Perforated Divider */}
              <div className="relative my-5 flex items-center">
                <div className="-ml-7 sm:-ml-9 h-6 w-6 rounded-full border border-stone-200 bg-stone-100" />
                <div className="flex-1 border-t border-dashed border-stone-200" />
                <div className="-mr-7 sm:-mr-9 h-6 w-6 rounded-full border border-stone-200 bg-stone-100" />
              </div>

              {/* QR & Payment Summary */}
              <div className="flex flex-col items-center justify-between gap-5 sm:flex-row">
                <DeterministicQR seed={`${selectedBooking.id}-${selectedBooking.eventCode}`} />

                <div className="w-full flex-1 space-y-2 text-sm">
                  <div className="flex items-center justify-between text-slate-500">
                    <span>Tickets ({selectedBooking.tickets}x)</span>
                    <span className="font-medium text-slate-700">
                      ${selectedBooking.pricePerTicket} each
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-500">
                    <span>Booked On</span>
                    <span className="font-medium text-slate-700">
                      {selectedBooking.bookingDate}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-stone-200 pt-2 text-base font-bold text-slate-900">
                    <span className="inline-flex items-center gap-1.5">
                      <Receipt className="h-4 w-4 text-teal-600" />
                      Total Paid
                    </span>
                    <span>${Number(selectedBooking.totalAmount || 0).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
