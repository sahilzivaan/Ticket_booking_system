import { Event } from '../../database/models/index.js';
import { isEventPast, parseEventDateTime } from '../../src/utils/bookingRules.js';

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

function validateCreateEventInput(body, currentUser) {
  const errors = {};

  const code = typeof body?.code === 'string' ? body.code.trim().toUpperCase() : '';
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const rawCategory = typeof body?.category === 'string' ? body.category.trim() : '';
  const category = rawCategory || 'Other';
  const date = typeof body?.date === 'string' ? body.date.trim() : '';
  const time = typeof body?.time === 'string' ? body.time.trim() : '';
  const venue = typeof body?.venue === 'string' ? body.venue.trim() : '';
  const organizer =
    typeof body?.organizer === 'string' && body.organizer.trim()
      ? body.organizer.trim()
      : currentUser?.name || 'PulseStage Productions';
  const image = typeof body?.image === 'string' ? body.image.trim() : '';
  const description = typeof body?.description === 'string' ? body.description.trim() : '';
  const featured = Boolean(body?.featured);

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

  const hasPrice = body?.price !== undefined && body?.price !== null && body?.price !== '';
  const price = hasPrice ? Number(body.price) : NaN;
  if (!hasPrice || !Number.isFinite(price) || price < 0) {
    errors.price = 'Price must be a valid non-negative number.';
  }

  const hasTotalSeats =
    body?.totalSeats !== undefined && body?.totalSeats !== null && body?.totalSeats !== '';
  const totalSeats = hasTotalSeats ? Number(body.totalSeats) : NaN;
  if (!hasTotalSeats || !Number.isInteger(totalSeats) || totalSeats < 1) {
    errors.totalSeats = 'Total seats must be a whole number of at least 1.';
  }

  const hasAvailableSeats =
    body?.availableSeats !== undefined &&
    body?.availableSeats !== null &&
    body?.availableSeats !== '';
  const availableSeats = hasAvailableSeats ? Number(body.availableSeats) : totalSeats;
  if (hasAvailableSeats) {
    if (!Number.isInteger(availableSeats) || availableSeats < 0) {
      errors.availableSeats = 'Available seats must be a non-negative whole number.';
    } else if (Number.isInteger(totalSeats) && availableSeats > totalSeats) {
      errors.availableSeats = 'Available seats cannot exceed total seats.';
    }
  }

  const rawStatus = typeof body?.status === 'string' ? body.status.trim() : '';
  let status = rawStatus;
  if (!status) {
    status = availableSeats === 0 ? 'Sold Out' : 'Upcoming';
  } else if (!VALID_STATUSES.includes(status)) {
    errors.status = `Status must be one of: ${VALID_STATUSES.join(', ')}.`;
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

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * GET /api/events
 * Returns a list of upcoming events (or all events when `upcoming=false` / `includePast=true`),
 * sorted chronologically by event date and time.
 */
export async function listEvents(req, res, next) {
  try {
    const query = {};

    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    if (category && category !== 'All') {
      query.category = category;
    }

    const venue = typeof req.query.venue === 'string' ? req.query.venue.trim() : '';
    if (venue && venue !== 'All Venues') {
      query.venue = venue;
    }

    if (req.query.featured === 'true') {
      query.featured = true;
    }

    const fromDate = typeof req.query.fromDate === 'string' ? req.query.fromDate.trim() : '';
    const toDate = typeof req.query.toDate === 'string' ? req.query.toDate.trim() : '';
    if (fromDate || toDate) {
      query.date = {};
      if (fromDate) query.date.$gte = fromDate;
      if (toDate) query.date.$lte = toDate;
    }

    if (req.query.maxPrice !== undefined && req.query.maxPrice !== '') {
      const maxPrice = Number(req.query.maxPrice);
      if (Number.isFinite(maxPrice) && maxPrice >= 0) {
        query.price = { $lte: maxPrice };
      }
    }

    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      query.$or = [
        { name: regex },
        { venue: regex },
        { category: regex },
        { code: regex },
      ];
    }

    const docs = await Event.find(query).lean();

    const includePast =
      req.query.upcoming === 'false' || req.query.includePast === 'true';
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

    const events = filtered.map(sanitizeEvent);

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
    const { isValid, errors, payload } = validateCreateEventInput(req.body, req.user);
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
}
