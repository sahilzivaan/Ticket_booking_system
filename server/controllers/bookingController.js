import mongoose from 'mongoose';
import { Booking, Event } from '../../database/models/index.js';
import { isEventPast } from '../../src/utils/bookingRules.js';
import { sanitizeEvent } from './eventController.js';

const VALID_BOOKING_STATUSES = ['Confirmed', 'Cancelled'];

/**
 * Serializes a Mongoose Booking document into the public API response shape.
 * @param {import('mongoose').Document} bookingDoc
 * @returns {Record<string, unknown>}
 */
export function sanitizeBooking(bookingDoc) {
  return {
    id: bookingDoc.bookingCode,
    bookingId: bookingDoc._id.toString(),
    bookingCode: bookingDoc.bookingCode,
    userId: bookingDoc.user ? bookingDoc.user.toString() : null,
    eventId: bookingDoc.event ? bookingDoc.event.toString() : null,
    eventName: bookingDoc.eventName,
    eventCode: bookingDoc.eventCode,
    category: bookingDoc.category,
    eventDate: bookingDoc.eventDate,
    eventTime: bookingDoc.eventTime,
    venue: bookingDoc.venue,
    image: bookingDoc.image,
    tickets: bookingDoc.tickets,
    pricePerTicket: bookingDoc.pricePerTicket,
    totalAmount: bookingDoc.totalAmount,
    bookingDate: bookingDoc.bookingDate,
    bookedAt: bookingDoc.bookedAt,
    status: bookingDoc.status,
    customerName: bookingDoc.customerName,
    customerEmail: bookingDoc.customerEmail,
  };
}

/**
 * GET /api/bookings/me
 * Returns all bookings belonging to the authenticated user, sorted newest first.
 * Supports optional `?status=Confirmed|Cancelled` query filtering.
 */
export async function getMyBookings(req, res, next) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required.' });
    }

    const { status } = req.query;
    if (status !== undefined && status !== '' && !VALID_BOOKING_STATUSES.includes(status)) {
      return res.status(400).json({
        message: 'Invalid booking status filter. Expected Confirmed or Cancelled.',
        errors: { status: 'Must be Confirmed or Cancelled.' },
      });
    }

    const ownershipFilter = {
      $or: [
        { user: req.user._id },
        { user: null, customerEmail: req.user.email },
        { user: { $exists: false }, customerEmail: req.user.email },
      ],
    };

    const queryFilter =
      status && VALID_BOOKING_STATUSES.includes(status)
        ? { ...ownershipFilter, status }
        : ownershipFilter;

    const bookingDocs = await Booking.find(queryFilter)
      .sort({ bookedAt: -1, createdAt: -1 })
      .lean();

    const bookings = bookingDocs.map(sanitizeBooking);
    const confirmed = bookings.filter((b) => b.status === 'Confirmed');
    const cancelled = bookings.filter((b) => b.status === 'Cancelled');

    return res.json({
      bookings,
      stats: {
        total: bookings.length,
        confirmed: confirmed.length,
        cancelled: cancelled.length,
        totalTickets: confirmed.reduce((sum, b) => sum + (b.tickets || 0), 0),
        totalSpent: confirmed.reduce((sum, b) => sum + (b.totalAmount || 0), 0),
      },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/bookings
 * Returns all customer bookings across all users (admin only).
 */
export async function getAllBookings(req, res, next) {
  try {
    const status = typeof req.query.status === 'string' ? req.query.status.trim() : undefined;

    if (status !== undefined && status !== '' && !VALID_BOOKING_STATUSES.includes(status)) {
      return res.status(400).json({
        message: 'Invalid booking status filter. Expected Confirmed or Cancelled.',
        errors: { status: 'Must be Confirmed or Cancelled.' },
      });
    }

    const queryFilter = status && VALID_BOOKING_STATUSES.includes(status) ? { status } : {};

    const bookingDocs = await Booking.find(queryFilter)
      .sort({ bookedAt: -1, createdAt: -1 })
      .lean();

    const bookings = bookingDocs.map(sanitizeBooking);
    const confirmed = bookings.filter((b) => b.status === 'Confirmed');
    const cancelled = bookings.filter((b) => b.status === 'Cancelled');

    return res.json({
      bookings,
      stats: {
        total: bookings.length,
        confirmed: confirmed.length,
        cancelled: cancelled.length,
        totalTickets: confirmed.reduce((sum, b) => sum + (b.tickets || 0), 0),
        totalSpent: confirmed.reduce((sum, b) => sum + (b.totalAmount || 0), 0),
      },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * Checks whether the given Booking document was made by the authenticated user.
 * @param {object} bookingDoc
 * @param {object} user
 * @returns {boolean}
 */
function isBookingOwnedByUser(bookingDoc, user) {
  if (!bookingDoc || !user) return false;
  if (bookingDoc.user) {
    return bookingDoc.user.toString() === user._id.toString();
  }
  const bookingEmail = String(bookingDoc.customerEmail || '').trim().toLowerCase();
  const userEmail = String(user.email || '').trim().toLowerCase();
  return Boolean(bookingEmail && userEmail && bookingEmail === userEmail);
}

/**
 * POST /api/bookings/:id/cancel
 * Cancels a confirmed booking (only the user who made it) before the event starts,
 * and restores the booking's tickets to the linked event's `availableSeats`.
 */
export async function cancelBooking(req, res, next) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required.' });
    }

    const rawId = typeof req.params?.id === 'string' ? req.params.id.trim() : '';
    if (!rawId) {
      return res.status(400).json({ message: 'Invalid booking ID.' });
    }

    const lookupFilter = mongoose.Types.ObjectId.isValid(rawId)
      ? { $or: [{ _id: rawId }, { bookingCode: rawId.toUpperCase() }] }
      : { bookingCode: rawId.toUpperCase() };

    const booking = await Booking.findOne(lookupFilter);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }

    if (!isBookingOwnedByUser(booking, req.user)) {
      return res.status(403).json({
        message: 'Only the user who made this booking can cancel it.',
      });
    }

    if (booking.status === 'Cancelled') {
      return res.status(400).json({
        message: 'This booking has already been cancelled.',
      });
    }

    const linkedEvent = booking.event ? await Event.findById(booking.event).lean() : null;
    if (isEventPast(linkedEvent || booking)) {
      return res.status(400).json({
        message: 'Bookings can only be cancelled before the event starts.',
      });
    }

    const updatedBooking = await Booking.findOneAndUpdate(
      { _id: booking._id, status: 'Confirmed' },
      { $set: { status: 'Cancelled' } },
      { returnDocument: 'after' }
    );

    if (!updatedBooking) {
      return res.status(400).json({
        message: 'This booking has already been cancelled.',
      });
    }

    let updatedEvent = null;
    if (updatedBooking.event) {
      updatedEvent = await Event.findByIdAndUpdate(
        updatedBooking.event,
        { $inc: { availableSeats: updatedBooking.tickets } },
        { returnDocument: 'after' }
      );

      if (updatedEvent) {
        const updates = {};
        if (updatedEvent.availableSeats > updatedEvent.totalSeats) {
          updates.availableSeats = updatedEvent.totalSeats;
        }
        if (updatedEvent.status === 'Sold Out' && updatedEvent.availableSeats > 0) {
          updates.status = 'Upcoming';
        }
        if (Object.keys(updates).length > 0) {
          updatedEvent =
            (await Event.findByIdAndUpdate(
              updatedEvent._id,
              { $set: updates },
              { returnDocument: 'after' }
            )) || updatedEvent;
        }
      }
    }

    return res.json({
      message: `Booking ${updatedBooking.bookingCode} has been cancelled.`,
      booking: sanitizeBooking(updatedBooking),
      ...(updatedEvent ? { event: sanitizeEvent(updatedEvent) } : {}),
    });
  } catch (error) {
    return next(error);
  }
}
