import React, { useState, useEffect } from 'react';
import {
  X,
  Calendar,
  Clock,
  MapPin,
  Minus,
  Plus,
  Ticket,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function BookingModal({ event, isOpen, onClose }) {
  const { bookEvent } = useApp();
  const [ticketCount, setTicketCount] = useState(1);
  const [prevSessionKey, setPrevSessionKey] = useState(`${isOpen}-${event?.id}`);

  const sessionKey = `${isOpen}-${event?.id}`;
  if (sessionKey !== prevSessionKey) {
    setPrevSessionKey(sessionKey);
    if (isOpen) {
      setTicketCount(1);
    }
  }

  useEffect(() => {
    if (!isOpen) return;
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen || !event) return null;

  const maxSeats = Math.max(0, Number(event.availableSeats) || 0);
  const isSoldOut = maxSeats === 0;
  const totalAmount = (Number(event.price) || 0) * ticketCount;

  const handleDecrement = () => {
    setTicketCount((prev) => Math.max(1, prev - 1));
  };

  const handleIncrement = () => {
    setTicketCount((prev) => Math.min(maxSeats, prev + 1));
  };

  const handleConfirm = () => {
    if (isSoldOut) return;
    const success = bookEvent(event.id, ticketCount);
    if (success) {
      onClose?.();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-zinc-900/95 backdrop-blur-md border border-zinc-800 shadow-sm overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Image Banner */}
        <div className="relative h-40 w-full bg-zinc-950 overflow-hidden">
          {event.image ? (
            <img
              src={event.image}
              alt={event.name}
              className="w-full h-full object-cover opacity-80"
            />
          ) : (
            <div className="w-full h-full gradient-primary opacity-40" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-zinc-900/40 to-transparent" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="absolute top-3 right-3 p-2 rounded-lg bg-zinc-950/75 hover:bg-zinc-900 text-zinc-300 hover:text-white border border-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="absolute bottom-3 left-5 right-5 flex items-end justify-between gap-3">
            <div>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium bg-zinc-950/80 text-violet-300 border border-violet-500/30 mb-1.5">
                {event.code}
              </span>
              <h2
                id="booking-modal-title"
                className="text-xl font-bold tracking-tight text-zinc-100 line-clamp-1"
              >
                {event.name}
              </h2>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Event Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-zinc-950/60 border border-zinc-800/80 text-xs text-zinc-300">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-violet-400 shrink-0" />
              <span>{event.date}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>{event.time}</span>
            </div>
            <div className="flex items-center gap-2 sm:col-span-2">
              <MapPin className="w-4 h-4 text-rose-400 shrink-0" />
              <span className="truncate">{event.venue}</span>
            </div>
            <div className="flex items-center gap-2 sm:col-span-2 pt-1 border-t border-zinc-800/60">
              <Users className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                <strong className="text-zinc-100">{maxSeats}</strong> of{' '}
                {event.totalSeats} seats available
              </span>
            </div>
          </div>

          {/* Ticket Quantity Selector */}
          <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-zinc-950/50 border border-zinc-800/80">
            <div>
              <p className="text-sm font-semibold text-zinc-100">
                Number of Tickets
              </p>
              <p className="text-xs text-zinc-400">
                ${event.price} per ticket
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleDecrement}
                disabled={isSoldOut || ticketCount <= 1}
                aria-label="Decrease ticket quantity"
                className="w-9 h-9 rounded-lg flex items-center justify-center bg-zinc-900 border border-zinc-800 text-zinc-200 hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <Minus className="w-4 h-4" />
              </button>

              <span className="w-8 text-center text-base font-bold text-zinc-100 tabular-nums">
                {isSoldOut ? 0 : ticketCount}
              </span>

              <button
                type="button"
                onClick={handleIncrement}
                disabled={isSoldOut || ticketCount >= maxSeats}
                aria-label="Increase ticket quantity"
                className="w-9 h-9 rounded-lg flex items-center justify-center bg-zinc-900 border border-zinc-800 text-zinc-200 hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Price Summary */}
          <div className="flex items-center justify-between px-1">
            <div>
              <p className="text-xs uppercase tracking-wider text-zinc-400 font-medium">
                Total Amount
              </p>
              <p className="text-xs text-zinc-500">
                {ticketCount} × ${event.price}
              </p>
            </div>
            <p className="text-2xl font-bold tracking-tight gradient-text">
              ${totalAmount}
            </p>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-zinc-800/80">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm font-medium bg-zinc-900/60 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 transition-all"
            >
              Close
            </button>

            <button
              type="button"
              disabled={isSoldOut}
              onClick={handleConfirm}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-white gradient-primary border border-white/15 hover:opacity-95 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
            >
              <Ticket className="w-4 h-4" />
              {isSoldOut ? 'Sold Out' : 'Confirm Booking'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
