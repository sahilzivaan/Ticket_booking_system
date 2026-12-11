import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { Booking, Event } from '../../database/models/index.js';
import {
  formatBookingTimestamp,
  isEventPast,
  parseEventDateTime,
} from '../../src/utils/bookingRules.js';

const VALID_CATEGORIES = [
  'Music',
  'Technology',
  'Business',
  'Sports',
  'Entertainment',
  'Workshops',
  'Other',
];

const VALID_STATUSES = ['Upcoming', 'Trending', 'Limited', 'Sold Out'];

function sanitizeEvent(eventDoc) {
  return {
    id: eventDoc._id.toString(),
    code: eventDoc.code,
    name: eventDoc.name,
    category: eventDoc.category,
    date: eventDoc.date,
    time: eventDoc.time,
    venue: eventDoc.venue,
    price: eventDoc.price,
    totalSeats: eventDoc.totalSeats,
    availableSeats: eventDoc.availableSeats,
    status: eventDoc.status,
    featured: eventDoc.featured,
    organizer: eventDoc.organizer,
    image: eventDoc.image,
    description: eventDoc.description,
    createdAt: eventDoc.createdAt,
    updatedAt: eventDoc.updatedAt,
  };
}

function validateEventPayload(body, currentUser, existingEvent = null) {
  const errors = {};

  const rawCode = body?.code !== undefined ? body.code : existingEvent?.code;
  const code = typeof rawCode === 'string' ? rawCode.trim().toUpperCase() : '';

  const rawName = body?.name !== undefined ? body.name : existingEvent?.name;
  const name = typeof rawName === 'string' ? rawName.trim() : '';

  const rawCategoryInput =
    body?.category !== undefined ? body.category : existingEvent?.category;
  const rawCategory = typeof rawCategoryInput === 'string' ? rawCategoryInput.trim() : '';
  const category = rawCategory || 'Other';

  const rawDate = body?.date !== undefined ? body.date : existingEvent?.date;
  const date = typeof rawDate === 'string' ? rawDate.trim() : '';

  const rawTime = body?.time !== undefined ? body.time : existingEvent?.time;
  const time = typeof rawTime === 'string' ? rawTime.trim() : '';

  const rawVenue = body?.venue !== undefined ? body.venue : existingEvent?.venue;
  const venue = typeof rawVenue === 'string' ? rawVenue.trim() : '';

  const rawOrganizer =
    body?.organizer !== undefined ? body.organizer : existingEvent?.organizer;
  const organizer =
    typeof rawOrganizer === 'string' && rawOrganizer.trim()
      ? rawOrganizer.trim()
      : currentUser?.name || 'PulseStage Productions';

  const rawImage = body?.image !== undefined ? body.image : existingEvent?.image;
  const image = typeof rawImage === 'string' ? rawImage.trim() : '';

  const rawDescription =
    body?.description !== undefined ? body.description : existingEvent?.description;
  const description = typeof rawDescription === 'string' ? rawDescription.trim() : '';

  const featured =
    body?.featured !== undefined ? Boolean(body.featured) : Boolean(existingEvent?.featured);

  if (!code) {
    errors.code = 'Event code is required.';
  }

  if (!name) {
    errors.name = 'Event name is required.';
  }

  if (!VALID_CATEGORIES.includes(category)) {
    errors.category = `Category must be one of: ${VALID_CATEGORIES.join(', ')}.`;
  }

  if (!date) {
    errors.date = 'Event date is required.';
  }

  if (!time) {
    errors.time = 'Event time is required.';
  }

  if (!venue) {
    errors.venue = 'Event venue is required.';
  }

  const rawPrice = body?.price !== undefined ? body.price : existingEvent?.price;
  const hasPrice = rawPrice !== undefined && rawPrice !== null && rawPrice !== '';
  const price = hasPrice ? Number(rawPrice) : NaN;
  if (!hasPrice || !Number.isFinite(price) || price < 0) {
    errors.price = 'Price must be a valid non-negative number.';
  }

  const rawTotalSeats =
    body?.totalSeats !== undefined ? body.totalSeats : existingEvent?.totalSeats;
  const hasTotalSeats =
    rawTotalSeats !== undefined && rawTotalSeats !== null && rawTotalSeats !== '';
  const totalSeats = hasTotalSeats ? Number(rawTotalSeats) : NaN;
  if (!hasTotalSeats || !Number.isInteger(totalSeats) || totalSeats < 1) {
    errors.totalSeats = 'Total seats must be a whole number of at least 1.';
  }

  const hasExplicitAvailableSeats =
    body?.availableSeats !== undefined &&
    body?.availableSeats !== null &&
    body?.availableSeats !== '';
  let availableSeats;
  if (hasExplicitAvailableSeats) {
    availableSeats = Number(body.availableSeats);
    if (!Number.isInteger(availableSeats) || availableSeats < 0) {
      errors.availableSeats = 'Available seats must be a non-negative whole number.';
    } else if (Number.isInteger(totalSeats) && availableSeats > totalSeats) {
      errors.availableSeats = 'Available seats cannot exceed total seats.';
    }
  } else if (existingEvent) {
    availableSeats = Number.isInteger(totalSeats)
      ? Math.min(existingEvent.availableSeats, totalSeats)
      : existingEvent.availableSeats;
  } else {
    availableSeats = totalSeats;
  }

  const rawStatusInput = body?.status !== undefined ? body.status : existingEvent?.status;
  const rawStatus = typeof rawStatusInput === 'string' ? rawStatusInput.trim() : '';
  let status = rawStatus;
  if (!status) {
    status = availableSeats === 0 ? 'Sold Out' : 'Upcoming';
  } else if (!VALID_STATUSES.includes(status)) {
    errors.status = `Status must be one of: ${VALID_STATUSES.join(', ')}.`;
  } else if (availableSeats === 0) {
    status = 'Sold Out';
  } else if (existingEvent && status === 'Sold Out' && availableSeats > 0) {
    status = 'Upcoming';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    payload: {
      code,
      name,
      category,
      date,
      time,
      venue,
      price,
      totalSeats,
      availableSeats,
      status,
      featured,
      organizer,
      image,
      description,
    },
  };
}

function handleEventWriteError(error, req, res, next) {
  if (error?.code === 11000) {
    const code = typeof req.body?.code === 'string' ? req.body.code.trim().toUpperCase() : '';
    return res.status(409).json({
      message: `Event code "${code}" already exists.`,
      errors: { code: `Event code "${code}" already exists.` },
    });
  }
  if (error?.name === 'ValidationError') {
    const errors = {};
    for (const [field, detail] of Object.entries(error.errors || {})) {
      errors[field] = detail.message;
    }
    const firstError = Object.values(errors)[0] || 'Invalid event details.';
    return res.status(400).json({ message: firstError, errors });
  }
  return next(error);
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildEventQuery(params = {}) {
  const errors = {};
  const query = {};

  const category = typeof params.category === 'string' ? params.category.trim() : '';
  if (category && category.toLowerCase() !== 'all') {
    query.category = new RegExp(`^${escapeRegex(category)}$`, 'i');
  }

  const venue = typeof params.venue === 'string' ? params.venue.trim() : '';
  if (venue && venue.toLowerCase() !== 'all venues') {
    query.venue = new RegExp(escapeRegex(venue), 'i');
  }

  const name = typeof params.name === 'string' ? params.name.trim() : '';
  if (name) {
    query.name = new RegExp(escapeRegex(name), 'i');
  }

  if (params.featured === 'true') {
    query.featured = true;
  }

  const fromDate =
    typeof (params.fromDate ?? params.startDate ?? params.dateFrom) === 'string'
      ? (params.fromDate ?? params.startDate ?? params.dateFrom).trim()
      : '';
  const toDate =
    typeof (params.toDate ?? params.endDate ?? params.dateTo) === 'string'
      ? (params.toDate ?? params.endDate ?? params.dateTo).trim()
      : '';

  if (fromDate && toDate && fromDate > toDate) {
    errors.dateRange = 'fromDate cannot be after toDate.';
  } else if (fromDate || toDate) {
    query.date = {};
    if (fromDate) query.date.$gte = fromDate;
    if (toDate) query.date.$lte = toDate;
  }

  const hasMinPrice = params.minPrice !== undefined && params.minPrice !== '';
  const hasMaxPrice = params.maxPrice !== undefined && params.maxPrice !== '';
  const minPrice = hasMinPrice ? Number(params.minPrice) : null;
  const maxPrice = hasMaxPrice ? Number(params.maxPrice) : null;

  if (hasMinPrice && (!Number.isFinite(minPrice) || minPrice < 0)) {
    errors.minPrice = 'minPrice must be a valid non-negative number.';
  }
  if (hasMaxPrice && (!Number.isFinite(maxPrice) || maxPrice < 0)) {
    errors.maxPrice = 'maxPrice must be a valid non-negative number.';
  }
  if (
    minPrice !== null &&
    maxPrice !== null &&
    Number.isFinite(minPrice) &&
    Number.isFinite(maxPrice) &&
    minPrice > maxPrice
  ) {
    errors.priceRange = 'minPrice cannot exceed maxPrice.';
  }

  if (!errors.minPrice && !errors.maxPrice && !errors.priceRange && (minPrice !== null || maxPrice !== null)) {
    query.price = {};
    if (minPrice !== null) query.price.$gte = minPrice;
    if (maxPrice !== null) query.price.$lte = maxPrice;
  }

  const search = typeof (params.search ?? params.q) === 'string' ? (params.search ?? params.q).trim() : '';
  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    query.$or = [
      { name: regex },
      { venue: regex },
      { category: regex },
      { code: regex },
    ];
  }

  const includePast = params.upcoming === 'false' || params.includePast === 'true';

  return { query, includePast, errors };
}

async function fetchMatchingEvents(params) {
  const { query, includePast, errors } = buildEventQuery(params);
  if (Object.keys(errors).length > 0) {
    return { errors, events: null };
  }

  const docs = await Event.find(query).lean();
  const nowMs = Date.now();

  const filtered = includePast
    ? docs
    : docs.filter((doc) => !isEventPast(doc, nowMs));

  filtered.sort((a, b) => {
    const timeA = parseEventDateTime(a.date, a.time)?.getTime() ?? Number.MAX_SAFE_INTEGER;
    const timeB = parseEventDateTime(b.date, b.time)?.getTime() ?? Number.MAX_SAFE_INTEGER;
    if (timeA !== timeB) return timeA - timeB;
    return String(a.name || '').localeCompare(String(b.name || ''));
  });

  return { errors: null, events: filtered.map(sanitizeEvent) };
}

/**
 * GET /api/events
 * Returns a list of upcoming events (or all events when `upcoming=false` / `includePast=true`),
 * sorted chronologically by event date and time.
 */
export async function listEvents(req, res, next) {
  try {
    const { errors, events } = await fetchMatchingEvents(req.query);
    if (errors) {
      const firstError = Object.values(errors)[0] || 'Invalid query parameters.';
      return res.status(400).json({ message: firstError, errors });
    }

    return res.status(200).json({
      events,
      total: events.length,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/events/search
 * Searches events by name, venue, category, date range (fromDate/toDate),
 * or price range (minPrice/maxPrice).
 */
export async function searchEvents(req, res, next) {
  try {
    const { errors, events } = await fetchMatchingEvents(req.query);
    if (errors) {
      const firstError = Object.values(errors)[0] || 'Invalid search parameters.';
      return res.status(400).json({ message: firstError, errors });
    }

    return res.status(200).json({
      events,
      total: events.length,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/events
 * Creates a new event in MongoDB. Restricted to authenticated admin users.
 */
export async function createEvent(req, res, next) {
  try {
    const { isValid, errors, payload } = validateEventPayload(req.body, req.user);
    if (!isValid) {
      const firstError = Object.values(errors)[0] || 'Invalid event details.';
      return res.status(400).json({ message: firstError, errors });
    }

    const existingEvent = await Event.findOne({ code: payload.code }).lean();
    if (existingEvent) {
      return res.status(409).json({
        message: `Event code "${payload.code}" already exists.`,
        errors: { code: `Event code "${payload.code}" already exists.` },
      });
    }

    const createdEvent = await Event.create(payload);

    return res.status(201).json({
      message: 'Event created successfully.',
      event: sanitizeEvent(createdEvent),
    });
  } catch (error) {
    return handleEventWriteError(error, req, res, next);
  }
}

/**
 * PUT /api/events/:id
 * Updates an existing event's details in MongoDB. Restricted to authenticated admin users.
 */
export async function updateEvent(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid event ID.' });
    }

    const existingEvent = await Event.findById(id);
    if (!existingEvent) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    const { isValid, errors, payload } = validateEventPayload(
      req.body,
      req.user,
      existingEvent
    );
    if (!isValid) {
      const firstError = Object.values(errors)[0] || 'Invalid event details.';
      return res.status(400).json({ message: firstError, errors });
    }

    if (payload.code !== existingEvent.code) {
      const duplicate = await Event.findOne({
        code: payload.code,
        _id: { $ne: existingEvent._id },
      }).lean();
      if (duplicate) {
        return res.status(409).json({
          message: `Event code "${payload.code}" already exists.`,
          errors: { code: `Event code "${payload.code}" already exists.` },
        });
      }
    }

    existingEvent.set(payload);
    const updatedEvent = await existingEvent.save();

    return res.status(200).json({
      message: 'Event updated successfully.',
      event: sanitizeEvent(updatedEvent),
    });
  } catch (error) {
    return handleEventWriteError(error, req, res, next);
  }
}

/**
 * DELETE /api/events/:id
 * Deletes an event from MongoDB. Restricted to authenticated admin users.
 */
export async function deleteEvent(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid event ID.' });
    }

    const deletedEvent = await Event.findByIdAndDelete(id).lean();
    if (!deletedEvent) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    return res.status(200).json({
      message: `Deleted "${deletedEvent.name}".`,
      event: sanitizeEvent(deletedEvent),
    });
  } catch (error) {
    return next(error);
  }
}

function sanitizeBooking(bookingDoc) {
  return {
    id: bookingDoc.bookingCode,
    bookingId: bookingDoc._id.toString(),
    bookingCode: bookingDoc.bookingCode,
    userId: bookingDoc.user ? bookingDoc.user.toString() : null,
    eventId: bookingDoc.event.toString(),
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
 * POST /api/events/:id/book
 * Books tickets for an event and atomically decrements `availableSeats`.
 * Open to both guests and authenticated users.
 */
export async function bookEvent(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid event ID.' });
    }

    const rawTickets = req.body?.tickets;
    const hasTickets =
      rawTickets !== undefined && rawTickets !== null && rawTickets !== '';
    const tickets = hasTickets ? Number(rawTickets) : NaN;
    if (!hasTickets || !Number.isInteger(tickets) || tickets < 1) {
      const message = 'Number of tickets must be a whole number of at least 1.';
      return res.status(400).json({
        message,
        errors: { tickets: message },
      });
    }

    const existingEvent = await Event.findById(id).lean();
    if (!existingEvent) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    if (isEventPast(existingEvent)) {
      return res.status(400).json({
        message: 'This event has already passed and cannot be booked.',
      });
    }

    const rawCustomerName =
      typeof req.body?.customerName === 'string' ? req.body.customerName.trim() : '';
    const rawCustomerEmail =
      typeof req.body?.customerEmail === 'string'
        ? req.body.customerEmail.trim().toLowerCase()
        : '';

    if (rawCustomerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawCustomerEmail)) {
      const message = 'Please provide a valid email address.';
      return res.status(400).json({
        message,
        errors: { customerEmail: message },
      });
    }

    const customerName = rawCustomerName || req.user?.name || 'Guest';
    const customerEmail = rawCustomerEmail || req.user?.email || 'guest@pulsestage.io';

    let updatedEvent = await Event.findOneAndUpdate(
      { _id: id, availableSeats: { $gte: tickets } },
      { $inc: { availableSeats: -tickets } },
      { returnDocument: 'after' }
    );

    if (!updatedEvent) {
      const latestEvent = await Event.findById(id).lean();
      if (!latestEvent) {
        return res.status(404).json({ message: 'Event not found.' });
      }
      const message =
        latestEvent.availableSeats === 0
          ? 'This event is sold out.'
          : `Only ${latestEvent.availableSeats} seat(s) available for this booking.`;
      return res.status(400).json({
        message,
        errors: { tickets: message },
      });
    }

    const prevStatus = updatedEvent.status;
    if (updatedEvent.availableSeats === 0 && updatedEvent.status !== 'Sold Out') {
      updatedEvent =
        (await Event.findByIdAndUpdate(
          id,
          { $set: { status: 'Sold Out' } },
          { returnDocument: 'after' }
        )) || updatedEvent;
    }

    const now = new Date();
    const bookingCode = `BK-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    let createdBooking;
    try {
      createdBooking = await Booking.create({
        bookingCode,
        ...(req.user?._id ? { user: req.user._id } : {}),
        event: updatedEvent._id,
        eventName: updatedEvent.name,
        eventCode: updatedEvent.code,
        category: updatedEvent.category,
        eventDate: updatedEvent.date,
        eventTime: updatedEvent.time,
        venue: updatedEvent.venue,
        image: updatedEvent.image || '',
        tickets,
        pricePerTicket: updatedEvent.price,
        totalAmount: Number((updatedEvent.price * tickets).toFixed(2)),
        bookingDate: formatBookingTimestamp(now),
        bookedAt: now,
        status: 'Confirmed',
        customerName,
        customerEmail,
      });
    } catch (bookingError) {
      // Roll back seat decrement if creating the booking document fails
      await Event.findByIdAndUpdate(id, {
        $inc: { availableSeats: tickets },
        ...(prevStatus !== 'Sold Out' ? { $set: { status: prevStatus } } : {}),
      });
      throw bookingError;
    }

    return res.status(201).json({
      message: `Booked ${tickets} ticket${tickets > 1 ? 's' : ''} for ${updatedEvent.name}!`,
      booking: sanitizeBooking(createdBooking),
      event: sanitizeEvent(updatedEvent),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/events/:id/add-seats
 * Atomically adds seats to an event's `totalSeats` and `availableSeats` (Admin only).
 * Reopens a 'Sold Out' event to 'Upcoming' when available seats become positive.
 */
export async function addSeats(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid event ID.' });
    }

    const rawSeats = req.body?.seats;
    const hasSeats =
      rawSeats !== undefined && rawSeats !== null && rawSeats !== '';
    const seats = hasSeats ? Number(rawSeats) : NaN;

    if (!hasSeats || !Number.isInteger(seats) || seats < 1) {
      const message = 'Seats to add must be a whole number of at least 1.';
      return res.status(400).json({
        message,
        errors: { seats: message },
      });
    }

    let updatedEvent = await Event.findByIdAndUpdate(
      id,
      { $inc: { totalSeats: seats, availableSeats: seats } },
      { returnDocument: 'after' }
    );

    if (!updatedEvent) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    if (updatedEvent.status === 'Sold Out' && updatedEvent.availableSeats > 0) {
      updatedEvent =
        (await Event.findByIdAndUpdate(
          id,
          { $set: { status: 'Upcoming' } },
          { returnDocument: 'after' }
        )) || updatedEvent;
    }

    return res.json({
      message: `Added ${seats} seat${seats > 1 ? 's' : ''} to ${updatedEvent.name}.`,
      event: sanitizeEvent(updatedEvent),
    });
  } catch (error) {
    return next(error);
  }
}
