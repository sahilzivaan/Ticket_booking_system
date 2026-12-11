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
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { useApp } from '../context/AppContext';
import { CATEGORY_STYLES } from '../data/mockData';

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
    <div className="inline-flex flex-col items-center gap-2 rounded-xl bg-zinc-100 p-3 border border-white/20">
      <div
        className="grid gap-0.5"
        style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
        aria-label="Digital ticket QR code"
      >
        {cells.map((filled, idx) => (
          <span
            key={idx}
            className={`h-2.5 w-2.5 rounded-[1px] ${
              filled ? 'bg-zinc-950' : 'bg-transparent'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export default function MyBookingsPage() {
  const { bookings, cancelBooking } = useApp();
  const [activeFilter, setActiveFilter] = useState('All');
  const [selectedBooking, setSelectedBooking] = useState(null);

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
    const total = bookings.length;
    const confirmed = bookings.filter((b) => b.status === 'Confirmed').length;
    const cancelled = bookings.filter((b) => b.status === 'Cancelled').length;
    return { total, confirmed, cancelled };
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    if (activeFilter === 'All') return bookings;
    return bookings.filter((b) => b.status === activeFilter);
  }, [bookings, activeFilter]);

  const tabCounts = {
    All: stats.total,
    Confirmed: stats.confirmed,
    Cancelled: stats.cancelled,
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900/80 px-3 py-1 text-xs font-medium uppercase tracking-wider text-zinc-400">
              <Ticket className="h-3.5 w-3.5 text-violet-400" />
              Ticket Wallet
            </span>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-zinc-100 sm:text-4xl">
              My Bookings
            </h1>
            <p className="mt-1.5 text-sm text-zinc-400 sm:text-base">
              View your digital passes, manage upcoming reservations, and track booking history.
            </p>
          </div>
          <Link
            to="/events"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-100 px-4 py-2.5 text-sm font-medium text-zinc-900 transition-all hover:bg-zinc-200 active:scale-[0.98]"
          >
            <Sparkles className="h-4 w-4 text-violet-600" />
            Explore More Events
          </Link>
        </div>

        {/* 3 Booking Statistics Bento Cards */}
        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-6 backdrop-blur-md transition-all duration-200 hover:border-zinc-700">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                Total Bookings
              </span>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-500/30 bg-violet-500/15 text-violet-300">
                <Ticket className="h-5 w-5" />
              </span>
            </div>
            <p className="mt-4 text-3xl font-bold tracking-tight text-zinc-100">
              {stats.total}
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              All reservations across PulseStage
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-6 backdrop-blur-md transition-all duration-200 hover:border-zinc-700">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                Confirmed
              </span>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/15 text-emerald-300">
                <CheckCircle2 className="h-5 w-5" />
              </span>
            </div>
            <p className="mt-4 text-3xl font-bold tracking-tight text-zinc-100">
              {stats.confirmed}
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              Active passes ready for entry
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-6 backdrop-blur-md transition-all duration-200 hover:border-zinc-700">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                Cancelled
              </span>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/15 text-rose-300">
                <XCircle className="h-5 w-5" />
              </span>
            </div>
            <p className="mt-4 text-3xl font-bold tracking-tight text-zinc-100">
              {stats.cancelled}
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              Released reservations &amp; refunds
            </p>
          </div>
        </section>

        {/* Filter Tabs */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800/80 bg-zinc-900/60 p-1.5">
            {FILTER_TABS.map((tab) => {
              const isActive = activeFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveFilter(tab)}
                  className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-zinc-100 text-zinc-900'
                      : 'text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-200'
                  }`}
                >
                  <span>{tab}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      isActive
                        ? 'bg-zinc-900/10 text-zinc-900'
                        : 'bg-zinc-800 text-zinc-400'
                    }`}
                  >
                    {tabCounts[tab]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bookings List or Empty State */}
        {filteredBookings.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-zinc-800/80 bg-zinc-900/60 px-6 py-16 text-center backdrop-blur-md">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-900 text-zinc-400">
              <Ticket className="h-7 w-7" />
            </div>
            <h2 className="mt-5 text-xl font-semibold tracking-tight text-zinc-100">
              {bookings.length === 0
                ? 'No bookings yet'
                : `No ${activeFilter.toLowerCase()} bookings`}
            </h2>
            <p className="mt-2 max-w-md text-sm text-zinc-400">
              {bookings.length === 0
                ? 'Discover live concerts, tech summits, workshops, and showcases. Your booked passes will appear right here.'
                : `You do not have any ${activeFilter.toLowerCase()} bookings at the moment.`}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {bookings.length > 0 && activeFilter !== 'All' && (
                <button
                  type="button"
                  onClick={() => setActiveFilter('All')}
                  className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/60 px-4 py-2.5 text-sm font-medium text-zinc-200 transition-all hover:bg-zinc-800"
                >
                  Show All Bookings
                </button>
              )}
              <Link
                to="/events"
                className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-5 py-2.5 text-sm font-medium text-zinc-900 transition-all hover:bg-zinc-200 active:scale-[0.98]"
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
              const categoryClass =
                CATEGORY_STYLES[booking.category] || CATEGORY_STYLES.Other;

              return (
                <article
                  key={booking.id}
                  className="group overflow-hidden rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-6 backdrop-blur-md transition-all duration-200 hover:border-zinc-700"
                >
                  <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                    {/* Left: Thumbnail + Event Info */}
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                      <div className="relative h-32 w-full shrink-0 overflow-hidden rounded-xl border border-zinc-800 sm:h-28 sm:w-44">
                        <img
                          src={booking.image}
                          alt={booking.eventName}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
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
                                ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                                : 'border-rose-500/30 bg-rose-500/15 text-rose-300'
                            }`}
                          >
                            {isConfirmed ? (
                              <CheckCircle2 className="h-3 w-3" />
                            ) : (
                              <XCircle className="h-3 w-3" />
                            )}
                            {booking.status}
                          </span>
                          <span className="text-xs font-mono text-zinc-500">
                            {booking.id}
                          </span>
                        </div>

                        <h2 className="truncate text-lg font-semibold tracking-tight text-zinc-100 sm:text-xl">
                          {booking.eventName}
                        </h2>

                        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-zinc-400">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="h-4 w-4 text-zinc-500" />
                            {booking.eventDate}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="h-4 w-4 text-zinc-500" />
                            {booking.eventTime}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="h-4 w-4 text-zinc-500" />
                            {booking.venue}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Metrics & Actions */}
                    <div className="flex flex-col gap-4 border-t border-zinc-800/80 pt-4 sm:flex-row sm:items-center sm:justify-between lg:border-t-0 lg:pt-0">
                      <div className="flex items-center gap-6">
                        <div>
                          <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                            Tickets
                          </p>
                          <p className="mt-1 text-base font-semibold text-zinc-100">
                            {booking.tickets}{' '}
                            <span className="text-xs font-normal text-zinc-400">
                              {booking.tickets === 1 ? 'pass' : 'passes'}
                            </span>
                          </p>
                        </div>
                        <div>
                          <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                            Total Paid
                          </p>
                          <p className="mt-1 text-base font-bold text-zinc-100">
                            ${booking.totalAmount.toLocaleString()}
                          </p>
                        </div>
                        <div className="hidden sm:block">
                          <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                            Booked On
                          </p>
                          <p className="mt-1 text-sm text-zinc-300">
                            {booking.bookingDate}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => setSelectedBooking(booking)}
                          className="inline-flex items-center justify-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/80 px-3.5 py-2 text-sm font-medium text-zinc-200 transition-all hover:border-zinc-700 hover:bg-zinc-800 active:scale-[0.98]"
                        >
                          <Eye className="h-4 w-4 text-violet-400" />
                          View Details
                        </button>

                        {isConfirmed && (
                          <button
                            type="button"
                            onClick={() => cancelBooking(booking.id)}
                            className="inline-flex items-center justify-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-sm font-medium text-rose-300 transition-all hover:bg-rose-500/20 active:scale-[0.98]"
                          >
                            <Ban className="h-4 w-4" />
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
      </main>

      {/* Ticket Pass / Booking Details Modal */}
      {selectedBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80 p-4 backdrop-blur-sm"
          onClick={() => setSelectedBooking(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="ticket-pass-title"
        >
          <div
            className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 text-zinc-100"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Pass Banner */}
            <div className="relative h-36 w-full overflow-hidden border-b border-zinc-800">
              <img
                src={selectedBooking.image}
                alt={selectedBooking.eventName}
                className="h-full w-full object-cover opacity-50"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-zinc-900/60 to-transparent" />
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-zinc-950/70 text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-zinc-100"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="absolute bottom-4 left-6 right-6 flex items-end justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-zinc-950/70 px-2.5 py-0.5 text-xs font-medium text-zinc-200">
                    <QrCode className="h-3 w-3 text-violet-400" />
                    Digital Entry Pass
                  </span>
                  <h3
                    id="ticket-pass-title"
                    className="mt-1.5 text-lg font-bold tracking-tight text-zinc-100"
                  >
                    {selectedBooking.eventName}
                  </h3>
                </div>
                <span
                  className={`shrink-0 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                    selectedBooking.status === 'Confirmed'
                      ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                      : 'border-rose-500/30 bg-rose-500/15 text-rose-300'
                  }`}
                >
                  {selectedBooking.status}
                </span>
              </div>
            </div>

            {/* Pass Body */}
            <div className="p-6">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-3.5">
                  <span className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-zinc-500">
                    <Hash className="h-3.5 w-3.5" />
                    Booking ID
                  </span>
                  <p className="mt-1 font-mono font-semibold text-zinc-100">
                    {selectedBooking.id}
                  </p>
                </div>
                <div className="rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-3.5">
                  <span className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-zinc-500">
                    <Ticket className="h-3.5 w-3.5" />
                    Event Code
                  </span>
                  <p className="mt-1 font-mono font-semibold text-zinc-100">
                    {selectedBooking.eventCode}
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-2.5 rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-4 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-zinc-400">
                    <Calendar className="h-4 w-4 text-zinc-500" />
                    Date &amp; Time
                  </span>
                  <span className="font-medium text-zinc-100">
                    {selectedBooking.eventDate} • {selectedBooking.eventTime}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-zinc-400">
                    <MapPin className="h-4 w-4 text-zinc-500" />
                    Venue
                  </span>
                  <span className="text-right font-medium text-zinc-100">
                    {selectedBooking.venue}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-zinc-400">
                    <User className="h-4 w-4 text-zinc-500" />
                    Attendee
                  </span>
                  <span className="font-medium text-zinc-100">
                    {selectedBooking.customerName}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-zinc-400">
                    <Mail className="h-4 w-4 text-zinc-500" />
                    Email
                  </span>
                  <span className="font-medium text-zinc-300">
                    {selectedBooking.customerEmail}
                  </span>
                </div>
              </div>

              {/* Perforated Divider */}
              <div className="relative my-5 flex items-center">
                <div className="-ml-9 h-6 w-6 rounded-full border border-zinc-800 bg-zinc-950" />
                <div className="flex-1 border-t border-dashed border-zinc-700" />
                <div className="-mr-9 h-6 w-6 rounded-full border border-zinc-800 bg-zinc-950" />
              </div>

              {/* QR & Payment Summary */}
              <div className="flex flex-col items-center justify-between gap-5 sm:flex-row">
                <DeterministicQR seed={`${selectedBooking.id}-${selectedBooking.eventCode}`} />

                <div className="flex-1 space-y-2 text-sm w-full">
                  <div className="flex items-center justify-between text-zinc-400">
                    <span>Tickets ({selectedBooking.tickets}x)</span>
                    <span className="text-zinc-200">
                      ${selectedBooking.pricePerTicket} each
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-zinc-400">
                    <span>Booked On</span>
                    <span className="text-zinc-200">
                      {selectedBooking.bookingDate}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-zinc-800 pt-2 text-base font-bold text-zinc-100">
                    <span className="inline-flex items-center gap-1.5">
                      <Receipt className="h-4 w-4 text-violet-400" />
                      Total Paid
                    </span>
                    <span>${selectedBooking.totalAmount.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
