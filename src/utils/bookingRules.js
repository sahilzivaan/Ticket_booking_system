/**
 * Normalizes an event code for consistent case-insensitive uniqueness checks.
 * @param {string} code
 * @returns {string}
 */
export function normalizeEventCode(code) {
  return String(code || '').trim().toUpperCase();
}

/**
 * Parses an event's date (`YYYY-MM-DD`) and time (`HH:MM` or `hh:mm AM/PM`)
 * into a local Date instance. Returns `null` if the date/time cannot be parsed.
 * @param {string} dateStr
 * @param {string} timeStr
 * @returns {Date | null}
 */
export function parseEventDateTime(dateStr, timeStr) {
  const datePart = String(dateStr || '').trim();
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(datePart);
  if (!dateMatch) return null;

  const year = Number(dateMatch[1]);
  const month = Number(dateMatch[2]) - 1;
  const day = Number(dateMatch[3]);

  let hours = 23;
  let minutes = 59;

  const timePart = String(timeStr || '').trim();
  if (timePart) {
    const ampmMatch = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(timePart);
    const twentyFourMatch = /^(\d{1,2}):(\d{2})$/.exec(timePart);

    if (ampmMatch) {
      hours = Number(ampmMatch[1]);
      minutes = Number(ampmMatch[2]);
      const meridiem = ampmMatch[3].toUpperCase();
      if (hours < 1 || hours > 12 || minutes < 0 || minutes > 59) return null;
      if (meridiem === 'PM' && hours !== 12) hours += 12;
      if (meridiem === 'AM' && hours === 12) hours = 0;
    } else if (twentyFourMatch) {
      hours = Number(twentyFourMatch[1]);
      minutes = Number(twentyFourMatch[2]);
      if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
    } else {
      return null;
    }
  }

  const parsed = new Date(year, month, day, hours, minutes, 0, 0);
  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month ||
    parsed.getDate() !== day
  ) {
    return null;
  }

  return parsed;
}

/**
 * Returns true if the event's scheduled date and time have already passed.
 * @param {{ date?: string, time?: string, eventDate?: string, eventTime?: string } | null | undefined} eventOrBooking
 * @param {number} [nowMs=Date.now()]
 * @returns {boolean}
 */
export function isEventPast(eventOrBooking, nowMs = Date.now()) {
  if (!eventOrBooking) return false;
  const dateStr = eventOrBooking.date ?? eventOrBooking.eventDate;
  const timeStr = eventOrBooking.time ?? eventOrBooking.eventTime;
  const eventStart = parseEventDateTime(dateStr, timeStr);
  if (!eventStart) return false;
  return eventStart.getTime() <= nowMs;
}

/**
 * Checks whether the given user owns the given booking.
 * @param {object | null | undefined} booking
 * @param {object | null | undefined} user
 * @returns {boolean}
 */
export function isBookingOwner(booking, user) {
  if (!booking || !user) return false;
  if (booking.userId && user.id) {
    return String(booking.userId) === String(user.id);
  }
  const bookingEmail = String(booking.customerEmail || '').trim().toLowerCase();
  const userEmail = String(user.email || '').trim().toLowerCase();
  return Boolean(bookingEmail && userEmail && bookingEmail === userEmail);
}

/**
 * Formats a Date into a readable `YYYY-MM-DD HH:mm` timestamp string.
 * @param {Date} [date=new Date()]
 * @returns {string}
 */
export function formatBookingTimestamp(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}
