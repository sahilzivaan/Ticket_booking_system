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
import { showSuccessAlert } from '../utils/swal';
import { isEventPast } from '../utils/bookingRules';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

export default function BookingModal({ event, isOpen, onClose }) {
  const { bookEvent } = useApp();
  const [ticketCount, setTicketCount] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [prevSessionKey, setPrevSessionKey] = useState(`${isOpen}-${event?.id}`);

  const sessionKey = `${isOpen}-${event?.id}`;
  if (sessionKey !== prevSessionKey) {
    setPrevSessionKey(sessionKey);
    if (isOpen) {
      setTicketCount(1);
      setIsSubmitting(false);
    }
  }

  useBodyScrollLock(Boolean(isOpen && event));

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
  const isPastEvent = isEventPast(event);
  const isBookingDisabled = isSoldOut || isPastEvent;
  const totalAmount = (Number(event.price) || 0) * ticketCount;

  const handleDecrement = () => {
    setTicketCount((prev) => Math.max(1, prev - 1));
  };

  const handleIncrement = () => {
    setTicketCount((prev) => Math.min(maxSeats, prev + 1));
  };

  const escapeHtml = (str) =>
    String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const handleConfirm = async () => {
    if (isBookingDisabled || isSubmitting) return;
    if (!Number.isInteger(ticketCount) || ticketCount < 1 || ticketCount > maxSeats) return;
    setIsSubmitting(true);
    try {
      const success = await bookEvent(event.id, ticketCount);
      if (success) {
        onClose?.();
        showSuccessAlert({
          title: 'Booking Confirmed!',
          html: `
            <div style="text-align:left;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px 14px;margin-top:8px;">
              <p style="font-weight:600;color:#0f172a;margin:0 0 4px 0;">${escapeHtml(event.name)}</p>
              <p style="font-size:12px;color:#64748b;margin:0;">
                ${ticketCount} Ticket${ticketCount > 1 ? 's' : ''} · <strong>$${totalAmount.toLocaleString()}</strong> total · ${escapeHtml(event.date)}
              </p>
            </div>
          `,
          confirmButtonText: 'Awesome!',
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto overscroll-contain p-3 sm:p-4 bg-slate-900/40 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-slate-200 shadow-sm"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Image Banner */}
        <div className="relative h-36 sm:h-40 w-full bg-slate-100 overflow-hidden">
          {event.image ? (
            <img
              src={event.image}
              alt={event.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full gradient-primary opacity-30" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/30 to-transparent" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="absolute top-3 right-3 min-w-[36px] min-h-[36px] flex items-center justify-center p-2 rounded-lg bg-white/90 hover:bg-white text-slate-700 hover:text-slate-900 border border-slate-200/80 shadow-sm transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="absolute bottom-3 left-4 right-4 sm:left-5 sm:right-5 flex items-end justify-between gap-3">
            <div className="min-w-0">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium bg-white/90 text-teal-700 border border-teal-200/80 mb-1.5">
                {event.code}
              </span>
              <h2
                id="booking-modal-title"
                className="text-lg sm:text-xl font-bold tracking-tight text-white line-clamp-1"
              >
                {event.name}
              </h2>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 space-y-4 sm:space-y-5">
          {/* Event Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600">
            <div className="flex items-center gap-2 min-w-0">
              <Calendar className="w-4 h-4 text-teal-600 shrink-0" />
              <span>{event.date}</span>
            </div>
            <div className="flex items-center gap-2 min-w-0">
              <Clock className="w-4 h-4 text-sky-600 shrink-0" />
              <span>{event.time}</span>
            </div>
            <div className="flex items-center gap-2 sm:col-span-2 min-w-0">
              <MapPin className="w-4 h-4 text-orange-500 shrink-0" />
              <span className="truncate min-w-0">{event.venue}</span>
            </div>
            <div className="flex items-center gap-2 sm:col-span-2 pt-1 border-t border-slate-200/80">
              <Users className="w-4 h-4 text-teal-600 shrink-0" />
              <span>
                <strong className="text-slate-900">{maxSeats}</strong> of{' '}
                {event.totalSeats} seats available
              </span>
            </div>
          </div>

          {/* Ticket Quantity Selector */}
          <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 sm:gap-4 p-3.5 sm:p-4 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900">
                Number of Tickets
              </p>
              <p className="text-xs text-slate-500">
                ${event.price} per ticket
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleDecrement}
                disabled={isBookingDisabled || ticketCount <= 1}
                aria-label="Decrease ticket quantity"
                className="w-10 h-10 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <Minus className="w-4 h-4" />
              </button>

              <span className="w-8 text-center text-base font-bold text-slate-900 tabular-nums">
                {isSoldOut ? 0 : ticketCount}
              </span>

              <button
                type="button"
                onClick={handleIncrement}
                disabled={isBookingDisabled || ticketCount >= maxSeats}
                aria-label="Increase ticket quantity"
                className="w-10 h-10 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Price Summary */}
          <div className="flex items-center justify-between px-1">
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-500 font-medium">
                Total Amount
              </p>
              <p className="text-xs text-slate-500">
                {ticketCount} × ${event.price}
              </p>
            </div>
            <p className="text-2xl font-bold tracking-tight gradient-text">
              ${totalAmount}
            </p>
          </div>

          {/* Footer Actions */}
          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 sm:gap-3 pt-3 border-t border-slate-200/80">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-medium bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 transition-all"
            >
              Close
            </button>

            <button
              type="button"
              disabled={isBookingDisabled || isSubmitting}
              onClick={handleConfirm}
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-white gradient-primary border border-transparent hover:opacity-95 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
            >
              <Ticket className="w-4 h-4" />
              {isPastEvent
                ? 'Event Passed'
                : isSoldOut
                  ? 'Sold Out'
                  : isSubmitting
                    ? 'Booking...'
                    : 'Confirm Booking'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
