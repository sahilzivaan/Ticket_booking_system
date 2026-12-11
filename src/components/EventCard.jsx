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

const STATUS_BADGES = {
  Trending: {
    className:
      'gradient-coral text-white border border-white/25 shadow-sm',
    icon: Flame,
  },
  Upcoming: {
    className:
      'bg-white/90 text-sky-700 border border-sky-200/80 backdrop-blur-md',
    icon: Sparkles,
  },
  'Sold Out': {
    className:
      'bg-white/90 text-rose-600 border border-rose-200 backdrop-blur-md',
    icon: Ban,
  },
};

export default function EventCard({ event, onBook }) {
  if (!event) return null;

  const isSoldOut = event.availableSeats === 0;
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

  return (
    <article className="group flex flex-col rounded-2xl bg-white/90 backdrop-blur-md border border-slate-200/80 hover:border-slate-300 overflow-hidden transition-all duration-300 shadow-sm">
      {/* Cover Image */}
      <div className="relative h-48 w-full overflow-hidden bg-slate-100">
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

        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 via-transparent to-transparent" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${statusConfig.className}`}
          >
            <StatusIcon className="w-3 h-3" />
            {effectiveStatus}
          </span>

          <span
            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border backdrop-blur-md ${categoryClass}`}
          >
            {event.category}
          </span>
        </div>

        {/* Bottom Code Pill */}
        <div className="absolute bottom-3 left-3">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium bg-white/90 text-slate-800 border border-slate-200/80 backdrop-blur-md">
            {event.code}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-col flex-1 p-5 space-y-4">
        <div className="space-y-2">
          <h3 className="text-lg font-semibold tracking-tight text-slate-900 line-clamp-2 group-hover:text-teal-700 transition-colors">
            {event.name}
          </h3>

          <div className="space-y-1.5 text-xs text-slate-600">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                {event.date}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                {event.time}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0" />
              <span className="truncate">{event.venue}</span>
            </div>
          </div>
        </div>

        {/* Seat Availability Progress */}
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500">Availability</span>
            <span
              className={`font-medium ${
                isSoldOut
                  ? 'text-rose-600'
                  : availSeats <= 25
                  ? 'text-orange-600'
                  : 'text-slate-800'
              }`}
            >
              {isSoldOut
                ? '0 seats left'
                : `${availSeats} / ${totalSeats} seats`}
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isSoldOut
                  ? 'bg-rose-400'
                  : availSeats <= 25
                  ? 'gradient-coral'
                  : 'gradient-primary'
              }`}
              style={{ width: `${isSoldOut ? 100 : Math.max(availabilityPct, 6)}%` }}
            />
          </div>
        </div>

        {/* Footer Price + Action */}
        <div className="mt-auto pt-4 border-t border-slate-200/80 flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-slate-500 font-medium">
              Ticket Price
            </p>
            <p className="text-xl font-bold tracking-tight text-slate-900">
              ${event.price}
            </p>
          </div>

          <button
            type="button"
            disabled={isSoldOut}
            onClick={() => onBook?.(event)}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
              isSoldOut
                ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                : 'gradient-primary text-white border border-transparent hover:opacity-95 active:scale-[0.98] shadow-sm cursor-pointer'
            }`}
          >
            <Ticket className="w-4 h-4" />
            {isSoldOut ? 'Sold Out' : 'Book Now'}
          </button>
        </div>
      </div>
    </article>
  );
}
