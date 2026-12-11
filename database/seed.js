import { connectDB, disconnectDB } from './connection.js';
import { User, Event, Booking } from './models/index.js';
import { INITIAL_EVENTS, INITIAL_BOOKINGS } from '../src/data/mockData.js';
import { hashPassword } from '../server/utils/auth.js';

const DEFAULT_USER = {
  name: 'Alex Rivera',
  email: 'alex@pulsestage.io',
  role: 'user',
  initials: 'AR',
};

const DEFAULT_ADMIN = {
  name: 'PulseStage Admin',
  email: 'admin@pulsestage.io',
  role: 'admin',
  initials: 'PA',
};

/**
 * Seeds MongoDB with the default user, initial events, and initial bookings.
 * Pass `--reset` to clear existing collections before seeding.
 */
async function seed() {
  const shouldReset = process.argv.includes('--reset');

  await connectDB();

  if (shouldReset) {
    await Promise.all([
      Booking.deleteMany({}),
      Event.deleteMany({}),
      User.deleteMany({}),
    ]);
  }

  const defaultPasswordHash = await hashPassword('demo1234');

  const user = await User.findOneAndUpdate(
    { email: DEFAULT_USER.email },
    { $setOnInsert: { ...DEFAULT_USER, passwordHash: defaultPasswordHash } },
    { upsert: true, returnDocument: 'after' }
  );

  await User.findOneAndUpdate(
    { email: DEFAULT_ADMIN.email },
    { $setOnInsert: { ...DEFAULT_ADMIN, passwordHash: defaultPasswordHash } },
    { upsert: true, returnDocument: 'after' }
  );

  const eventMap = new Map();
  for (const evt of INITIAL_EVENTS) {
    const { id: _legacyId, ...eventPayload } = evt;
    const savedEvent = await Event.findOneAndUpdate(
      { code: eventPayload.code },
      { $setOnInsert: eventPayload },
      { upsert: true, returnDocument: 'after' }
    );
    eventMap.set(evt.code, savedEvent);
  }

  for (const bk of INITIAL_BOOKINGS) {
    const { id: bookingCode, eventId: _legacyEventId, ...bookingPayload } = bk;
    const linkedEvent = eventMap.get(bookingPayload.eventCode);
    if (!linkedEvent) continue;

    await Booking.findOneAndUpdate(
      { bookingCode },
      {
        $setOnInsert: {
          bookingCode,
          user: user._id,
          event: linkedEvent._id,
          ...bookingPayload,
        },
      },
      { upsert: true, returnDocument: 'after' }
    );
  }

  const [userCount, eventCount, bookingCount] = await Promise.all([
    User.countDocuments(),
    Event.countDocuments(),
    Booking.countDocuments(),
  ]);

  console.log(
    `MongoDB seed complete -> users: ${userCount}, events: ${eventCount}, bookings: ${bookingCount}`
  );
}

seed()
  .catch((error) => {
    console.error('Database seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDB();
  });
