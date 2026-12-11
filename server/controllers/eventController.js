import { Event } from '../../database/models/index.js';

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
