import React from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  Flame,
  Sparkles,
  Ticket,
  Ban,
} from 'lucide-react';
import { CATEGORY_STYLES } from '../data/mockData';
import { isEventPast } from '../utils/bookingRules';

const STATUS_BADGES = {
  Trending: {
    className:
      'gradient-coral text-white border border-white/30 shadow-sm',
    icon: Flame,
  },
  Upcoming: {
    className:
      'bg-white/95 text-indigo-700 border border-indigo-200/80 backdrop-blur-md shadow-sm',
    icon: Sparkles,
  },
  'Sold Out': {
    className:
      'bg-white/95 text-rose-600 border border-rose-200/80 backdrop-blur-md shadow-sm',
    icon: Ban,
  },
};

export default function EventCard({ event, onBook }) {
  if (!event) return null;

  const isSoldOut = event.availableSeats === 0;
  const isPastEvent = isEventPast(event);
  const isBookDisabled = isSoldOut || isPastEvent;
  const effectiveStatus = isSoldOut ? 'Sold Out' : event.status || 'Upcoming';
  const statusConfig = STATUS_BADGES[effectiveStatus] || STATUS_BADGES.Upcoming;
  const StatusIcon = statusConfig.icon;

  const categoryClass =
    CATEGORY_STYLES[event.category] || CATEGORY_STYLES.Other;

  const totalSeats = Math.max(Number(event.totalSeats) || 1, 1);
  const availSeats = Math.max(Number(event.availableSeats) || 0, 0);
  const availabilityPct = Math.min(
    100,
    Math.round((availSeats / totalSeats) * 100)
  );
  const isLowSeats = !isSoldOut && availSeats <= 25;

  return (
    <article className="group flex flex-col rounded-2xl bg-white border border-stone-200/80 shadow-sm hover:border-teal-300/80 hover:-translate-y-1 transition-all duration-300 overflow-hidden">
      {/* Cover Image */}
      <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-stone-100">
        {event.image ? (
          <img
            src={event.image}
            alt={event.name}
            loading="lazy"
            className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${
              isSoldOut ? 'opacity-55 grayscale-[35%]' : ''
            }`}
          />
        ) : (
          <div className="w-full h-full gradient-primary opacity-25" />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/55 via-transparent to-transparent" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 sm:top-3.5 sm:left-3.5 sm:right-3.5 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${statusConfig.className}`}
          >
            <StatusIcon className="w-3 h-3" />
            {effectiveStatus}
          </span>

          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold bg-white/95 text-slate-800 border border-stone-200/80 backdrop-blur-md shadow-sm">
            {event.code}
          </span>
        </div>

        {/* Bottom-Left Floating Price Badge */}
        <div className="absolute bottom-3.5 left-3.5">
          <div className="inline-flex items-baseline gap-1 px-3 py-1 rounded-xl bg-white/95 backdrop-blur-md border border-stone-200/80 shadow-sm">
            <span className="text-sm font-bold tracking-tight text-slate-900">
              ${event.price}
            </span>
            <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
              / pass
            </span>
          </div>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-col flex-1 p-4 sm:p-6 space-y-3.5 sm:space-y-4">
        <div className="space-y-2.5">
          {/* Category Pill + Organizer Micro-tag */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${categoryClass}`}
            >
              {event.category}
            </span>
            {event.organizer && (
              <span className="text-[11px] font-medium text-amber-700 bg-amber-50/80 border border-amber-200/70 px-2 py-0.5 rounded-full truncate max-w-[140px] sm:max-w-[160px]">
                {event.organizer}
              </span>
            )}
          </div>

          <h3 className="text-lg font-bold tracking-tight text-slate-900 line-clamp-2 group-hover:text-teal-700 transition-colors">
            {event.name}
          </h3>

          <div className="space-y-2 pt-0.5 text-xs text-slate-600">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                <span className="w-5 h-5 rounded-md bg-teal-50 border border-teal-200/70 flex items-center justify-center shrink-0">
                  <Calendar className="w-3 h-3 text-teal-600" />
                </span>
                {event.date}
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                <span className="w-5 h-5 rounded-md bg-indigo-50 border border-indigo-200/70 flex items-center justify-center shrink-0">
                  <Clock className="w-3 h-3 text-indigo-600" />
                </span>
                {event.time}
              </span>
            </div>
            <div className="flex items-center gap-1.5 font-medium text-slate-600 min-w-0">
              <span className="w-5 h-5 rounded-md bg-rose-50 border border-rose-200/70 flex items-center justify-center shrink-0">
                <MapPin className="w-3 h-3 text-rose-500" />
              </span>
              <span className="truncate min-w-0">{event.venue}</span>
            </div>
          </div>
        </div>

        {/* Seat Availability Progress */}
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium">Availability</span>
            <span
              className={`font-semibold ${
                isSoldOut
                  ? 'text-rose-600'
                  : isLowSeats
                  ? 'text-rose-600'
                  : 'text-teal-700'
              }`}
            >
              {isSoldOut
                ? '0 seats left'
                : `${availSeats} / ${totalSeats} seats`}
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-stone-100 border border-stone-200/60 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isSoldOut
                  ? 'bg-rose-400'
                  : isLowSeats
                  ? 'gradient-coral'
                  : 'gradient-primary'
              }`}
              style={{ width: `${isSoldOut ? 100 : Math.max(availabilityPct, 6)}%` }}
            />
          </div>
        </div>

        {/* Footer Action */}
        <div className="mt-auto pt-4 border-t border-stone-200/80 flex items-center justify-between gap-3 flex-wrap sm:flex-nowrap">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
              Starting From
            </p>
            <p className="text-xl font-bold tracking-tight text-slate-900">
              ${event.price}
            </p>
          </div>

          <button
            type="button"
            disabled={isBookDisabled}
            onClick={() => onBook?.(event)}
            className={`inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2.5 rounded-xl text-sm font-semibold shrink-0 transition-all duration-200 ${
              isBookDisabled
                ? 'bg-stone-100 text-slate-400 border border-stone-200 cursor-not-allowed'
                : 'gradient-primary text-white border border-transparent hover:opacity-95 active:scale-[0.98] shadow-sm cursor-pointer'
            }`}
          >
            <Ticket className="w-4 h-4" />
            {isPastEvent ? 'Event Passed' : isSoldOut ? 'Sold Out' : 'Book Now'}
          </button>
        </div>
      </div>
    </article>
  );
}
